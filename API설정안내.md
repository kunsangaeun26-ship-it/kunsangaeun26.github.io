# AI 음식 분류 API 설정

이 프로젝트는 GitHub Pages에서 화면을 제공하고, Vercel Function이 OpenAI API 요청을 대신하는 구조입니다.

```text
브라우저의 음식 이름
        ↓
GitHub Pages의 사이트
        ↓ 음식 이름만 전달
Vercel의 /api/classify 백엔드
        ↓ 서버 비밀 설정의 API 키 사용
OpenAI Responses API
        ↓ 분류 결과
Vercel 백엔드가 category와 emoji만 반환
```

## 1. GitHub 저장소 준비

GitHub 저장소의 루트에 `index.html`, `style.css`, `script.js`, `api-config.js`, `package.json`, `api/` 폴더가 있도록 올립니다. 이 프로젝트 폴더의 내용물을 저장소 루트로 올리면 GitHub Pages가 `index.html`을 찾을 수 있습니다.

GitHub Pages 설정에서 배포할 브랜치와 루트 폴더를 선택합니다. 공개 주소는 보통 `https://깃허브아이디.github.io` 또는 `https://깃허브아이디.github.io/저장소이름` 형태입니다.

## 2. Vercel에 백엔드 배포

1. Vercel에서 같은 GitHub 저장소를 가져와 새 프로젝트를 만듭니다.
2. Root Directory는 이 사이트 파일들이 있는 폴더로 설정합니다.
3. Vercel 프로젝트의 Settings에서 Environment Variables를 엽니다.
4. 아래 값을 등록합니다.

   - `OPENAI_API_KEY`: OpenAI API 키
   - `ALLOWED_ORIGINS`: GitHub Pages의 사이트 출처. 예: `https://깃허브아이디.github.io`
   - `OPENAI_MODEL`: 선택 사항. 비우면 코드의 기본 모델을 사용합니다.

`ALLOWED_ORIGINS`에는 페이지 경로(`/저장소이름`)를 넣지 않고 도메인 출처만 넣습니다. 여러 출처를 허용하려면 쉼표로 구분합니다.

API 키는 이 안내 파일이나 `script.js`, `.env.example`, GitHub 저장소에 쓰지 마세요. Vercel의 Environment Variables에만 등록합니다. 실제 키를 저장소에 올렸다면 그 키를 폐기하고 새 키를 만들어야 합니다.

## 3. 사이트에 백엔드 주소 연결

Vercel 배포가 끝나면 프로젝트 주소가 만들어집니다. 그 주소 뒤에 `/api/classify`를 붙여 `api-config.js`의 빈 문자열에 넣습니다.

예를 들어 Vercel 프로젝트 주소가 `https://my-fridge.vercel.app`이라면 다음과 같습니다.

```js
const CLASSIFY_API_URL = "https://my-fridge.vercel.app/api/classify";
```

이 주소는 공개되어도 괜찮습니다. API 키와는 다릅니다. 변경한 `api-config.js`를 GitHub에 올리면 GitHub Pages에서 AI 분류를 사용할 수 있습니다.

## 현재 동작

- 음식 이름을 백엔드로 보내고, AI가 정해진 음식 분류 중 하나를 반환합니다.
- 백엔드는 분류 이름에 맞춰 미리 정한 이모지를 붙입니다. 새 이미지 파일을 생성하는 방식은 아닙니다.
- 백엔드는 `ALLOWED_ORIGINS`와 입력 길이를 확인합니다.
- 이 API 주소는 공개 주소이므로 CORS만으로 호출자를 완전히 제한하지는 못합니다. 사용량과 비용을 확인하고, 필요하면 호스팅 쪽 요청 제한을 추가합니다.
