# 키 이름 음성 파일(audio/ko, audio/en)을 Windows 기본 음성으로 만든다.
# 사용법: powershell -File tools/make-voices.ps1          (전부 다시 만들기)
#         powershell -File tools/make-voices.ps1 -Missing (없는 파일만 만들기)
# 필요: Microsoft Heami (한국어), Microsoft Zira (영어) 음성
param([int]$SampleRate = 22050, [switch]$Missing)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Add-Type -AssemblyName System.Speech
$code = @"
using System;
using System.IO;
using System.Globalization;
using System.Speech.Synthesis;
using System.Speech.AudioFormat;
using System.Text.RegularExpressions;

public static class VoiceMaker {
  public static int Make(SpeechSynthesizer s, string culture, string markup, int rate, int sr, string path) {
    var pb = new PromptBuilder(new CultureInfo(culture));
    foreach (Match m in Regex.Matches(markup, @"\{([^}]*)\}|[^{]+")) {
      if (m.Groups[1].Success) pb.AppendTextWithHint(m.Groups[1].Value, SayAs.SpellOut);
      else pb.AppendText(m.Value);
    }
    s.Rate = rate;
    var ms = new MemoryStream();
    s.SetOutputToAudioStream(ms, new SpeechAudioFormatInfo(sr, AudioBitsPerSample.Sixteen, AudioChannel.Mono));
    s.Speak(pb);
    s.SetOutputToNull();
    byte[] raw = ms.ToArray();
    int n = raw.Length / 2;
    var smp = new short[n];
    Buffer.BlockCopy(raw, 0, smp, 0, n * 2);
    // 앞뒤 무음 자르기
    int th = 350, first = 0, last = n - 1;
    while (first < n && Math.Abs((int)smp[first]) < th) first++;
    while (last > first && Math.Abs((int)smp[last]) < th) last--;
    first = Math.Max(0, first - sr * 15 / 1000);
    last = Math.Min(n - 1, last + sr * 70 / 1000);
    int len = Math.Max(1, last - first + 1);
    // 소리 크기 맞추기 (최대 90%)
    int peak = 1;
    for (int i = first; i <= last; i++) peak = Math.Max(peak, Math.Abs((int)smp[i]));
    double gain = Math.Min(4.0, 0.9 * 32767.0 / peak);
    var outS = new short[len];
    int fade = sr * 8 / 1000;
    for (int i = 0; i < len; i++) {
      double v = smp[first + i] * gain;
      if (i < fade) v *= (double)i / fade;
      if (len - 1 - i < fade) v *= (double)(len - 1 - i) / fade;
      outS[i] = (short)Math.Max(-32768, Math.Min(32767, Math.Round(v)));
    }
    using (var fs = File.Create(path))
    using (var w = new BinaryWriter(fs)) {
      int dataLen = len * 2;
      w.Write(new char[] {'R','I','F','F'}); w.Write(36 + dataLen);
      w.Write(new char[] {'W','A','V','E'});
      w.Write(new char[] {'f','m','t',' '}); w.Write(16); w.Write((short)1); w.Write((short)1);
      w.Write(sr); w.Write(sr * 2); w.Write((short)2); w.Write((short)16);
      w.Write(new char[] {'d','a','t','a'}); w.Write(dataLen);
      var bytes = new byte[dataLen];
      Buffer.BlockCopy(outS, 0, bytes, 0, dataLen);
      w.Write(bytes);
    }
    return len * 1000 / sr;
  }
}
"@
Add-Type -TypeDefinition $code -ReferencedAssemblies System.Speech

$lines = Get-Content -Encoding UTF8 (Join-Path $root 'js\keys.js')
$rows = foreach ($l in $lines) {
  if ($l -match '^\s*(\[".*"\]),\s*$') { ,(ConvertFrom-Json $Matches[1]) }
}
"키 이름 {0}개" -f $rows.Count

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices = @(
  @{ dir = 'ko'; voice = 'Microsoft Heami Desktop'; culture = 'ko-KR'; col = 2 },
  @{ dir = 'en'; voice = 'Microsoft Zira Desktop';  culture = 'en-US'; col = 3 }
)
foreach ($v in $voices) {
  $synth.SelectVoice($v.voice)
  $outDir = Join-Path $root ("audio\" + $v.dir)
  New-Item -ItemType Directory -Force $outDir | Out-Null
  $total = 0
  foreach ($r in $rows) {
    $id = $r[1]; $text = $r[$v.col]
    $path = Join-Path $outDir "$id.wav"
    if ($Missing -and (Test-Path $path)) { continue }
    if ($v.dir -eq 'ko') { $text = $text -replace '[{}]', '' }
    $rate = if ($id -like 'p-*') { 0 } else { 1 }
    $ms = [VoiceMaker]::Make($synth, $v.culture, $text, $rate, $SampleRate, $path)
    "  {0}/{1}.wav {2}ms" -f $v.dir, $id, $ms
    $total += $ms
  }
  $size = (Get-ChildItem $outDir -Filter *.wav | Measure-Object Length -Sum).Sum
  "{0}: {1}개, 총 {2:N1}초, {3:N0} KB" -f $v.dir, $rows.Count, ($total/1000), ($size/1KB)
}
$synth.Dispose()
