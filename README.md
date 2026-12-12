# 판다 타자 교실 2.0

**[판다 타자 교실 2.0 열기](https://rfreqeepyn-ux.github.io/panda-typing/)**

[0 키보드 탐험](https://rfreqeepyn-ux.github.io/panda-typing/#course-0) · [1 기본 자리](https://rfreqeepyn-ux.github.io/panda-typing/#course-1) · [2 윗줄](https://rfreqeepyn-ux.github.io/panda-typing/#course-2) · [3 아랫줄](https://rfreqeepyn-ux.github.io/panda-typing/#course-3) · [4 대문자](https://rfreqeepyn-ux.github.io/panda-typing/#course-4) · [5 숫자와 특수문자](https://rfreqeepyn-ux.github.io/panda-typing/#course-5) · [6 괄호와 꺾쇠](https://rfreqeepyn-ux.github.io/panda-typing/#course-6) · [7 단어](https://rfreqeepyn-ux.github.io/panda-typing/#course-7) · [8 문장](https://rfreqeepyn-ux.github.io/panda-typing/#course-8) · [9 줄바꿈과 들여쓰기](https://rfreqeepyn-ux.github.io/panda-typing/#course-9)

영문 자판을 처음 쓰는 분이 F와 J부터 줄바꿈과 들여쓰기까지 한 글자씩 연습하는 웹 앱입니다. 9개 코스에 40단계가 있습니다.

## 첫 연습

1. 키보드 가운데 줄에서 작은 돌기가 있는 F와 J를 찾아 양손 검지를 올립니다.
2. 첫 화면에서 Enter를 누릅니다. 화면의 색칠된 글자를 보고 키를 한 번 눌렀다가 뗍니다.
3. 틀려도 다음 글자로 넘어가지 않습니다. 같은 키를 다시 찾아보세요.
4. 결과 화면에서 Enter로 다음 단계, Space로 다시 연습, Esc로 처음 화면을 선택합니다.

처음에는 속도보다 키를 찾아서 한 번씩 누르는 동작에 집중하세요. 한국어·영어 음성, 손가락 안내와 효과음은 **연습 설정**에서 조절합니다.

## 키보드로 이동하기

- 첫 화면에서 숫자 키로 코스를 열고 단계 번호를 한 번 더 누릅니다. 예를 들어 6, 4를 차례로 누르면 꺾쇠 연습을 시작합니다. 위아래 화살표와 Enter로도 단계를 고를 수 있습니다.
- 0을 누르면 키보드 탐험을 엽니다. 실제 키보드에서는 Shift를 누른 채 다른 키를 누릅니다. 화면 자판에서는 Shift를 한 번 선택한 뒤 다음 키를 누릅니다.
- 연습 중 F2로 자판과 손 그림을 숨기거나 다시 표시합니다. Esc를 누르면 처음으로 돌아갑니다.
- 연습에는 물리 키보드가 필요합니다. 한글 입력 상태에서도 US QWERTY 키 위치에 따라 영문을 인식합니다.

## 배울 내용

- 한 칸 띄우기, Backspace로 지우기, 대소문자 전환을 따로 연습합니다.
- 숫자와 기호 전체 연습에는 0부터 9까지와 영문 자판의 특수문자 32개가 모두 나옵니다. 괄호는 `()` `[]` `{}` `<>` 네 종류를 짝지어 연습합니다.
- 9번 코스에서 ↵는 Enter, →는 Tab입니다. 이 연습지에서 Tab 한 번은 네 칸으로 표시합니다. 실제 편집기에서는 설정에 따라 다릅니다.
- 네 번 연속 맞히면 판다가 물구나무를 섭니다. 열 번 연속 맞히거나 단계를 마치면 백덤블링을 합니다. 첫 화면의 동작 버튼으로도 볼 수 있습니다.
- 별점과 설정은 현재 브라우저의 로컬 저장소에만 기록합니다. 기존 버전의 기록도 유지합니다.

## 실행과 확인

저장소 폴더에서 아래 명령을 실행한 뒤 브라우저로 [로컬 주소](http://localhost:3000/)를 엽니다. 빌드 과정이 없는 정적 사이트입니다.

```sh
python3 -m http.server 3000
```

별도 터미널에서 아래 명령으로 단계별 문제 생성, 키 매핑과 음성 파일을 확인합니다.

```sh
node tools/test-lessons.cjs
```

GitHub Pages는 `main` 브랜치의 루트 폴더를 배포합니다. 음성 원본은 `audio/ko`와 `audio/en`에 있으며 `tools/make-voices.ps1`로 다시 만들 수 있습니다. 판다 원본 그림은 `img/`, 동작은 `js/panda.js`에 있습니다. Jua와 JetBrains Mono의 라이선스는 `fonts/`에 있습니다.
