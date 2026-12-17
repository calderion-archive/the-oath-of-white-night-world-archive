# 백야의 서약 — Calderion World Archive

초기 프로토타입입니다. HTML/CSS/JavaScript만 사용하며 별도의 설치가 필요하지 않습니다.

## 로컬에서 보기
1. 압축을 풉니다.
2. `index.html` 파일을 더블 클릭해 브라우저에서 엽니다.
3. 국가/영지와 인물 카드를 클릭해 상세 기록을 확인합니다.

## GitHub Pages에 공개하기
1. GitHub에서 새 Public Repository를 만듭니다. 예: `white-night-archive`
2. 이 폴더 안의 파일(`index.html`, `style.css`, `script.js`)을 저장소 최상위에 업로드합니다.
3. 저장소의 Settings → Pages로 이동합니다.
4. Build and deployment에서 `Deploy from a branch`를 선택합니다.
5. Branch는 `main`, 폴더는 `/ (root)`로 지정하고 Save를 누릅니다.
6. 잠시 후 `https://계정이름.github.io/저장소이름/` 주소로 공개됩니다.

## 파일 역할
- `index.html`: 페이지 구조와 콘텐츠 영역
- `style.css`: 색상, 글꼴, 배치, 반응형 디자인
- `script.js`: 메뉴 전환, 검색, 국가/인물 상세 팝업과 데이터

## 수정할 때
국가/영지 정보는 `script.js`의 `lands` 배열, 인물 정보는 `people` 배열에서 수정합니다.
현재 지도는 정확한 지형도가 아니라 위치 관계를 위한 개략 인덱스입니다. 확정된 지도 이미지나 SVG가 준비되면 교체하는 것이 좋습니다.

초기 버전에 들어간 설정은 현재까지 정리된 세계관 정보를 바탕으로 한 시작용 데이터입니다. 세부 설정은 직접 확인하고 수정해 주세요.
