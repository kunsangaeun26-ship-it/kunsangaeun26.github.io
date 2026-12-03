// 음식 정보를 담아 둘 배열입니다.
// 음식 하나마다 이름, 유통기한, 아이콘을 함께 저장합니다.
let foods = [];

// HTML 안의 입력칸과 화면 영역을 찾아 변수에 저장합니다.
let foodNameInput = document.getElementById("food-name");
let expiryDateInput = document.getElementById("expiry-date");
let aiResult = document.getElementById("ai-result");
let fridgeItems = document.getElementById("fridge-items");
let fridgeEmptyNote = document.getElementById("fridge-empty-note");
let foodList = document.getElementById("food-list");
let emptyList = document.getElementById("empty-list");
let itemCount = document.getElementById("item-count");
let addButton = document.getElementById("add-button");
let noticeButton = document.getElementById("notice-button");

// 버튼을 클릭했을 때 실행할 함수를 연결합니다.
addButton.onclick = addFood;
noticeButton.onclick = showTodayAlerts;

async function addFood() {
  // 입력칸에서 음식 이름과 유통기한을 읽습니다.
  let foodName = foodNameInput.value;
  let expiryDate = expiryDateInput.value;

  // 이름이나 날짜를 입력하지 않았다면 등록하지 않습니다.
  if (foodName === "") {
    alert("음식 이름을 입력해 주세요.");
    return;
  }

  if (expiryDate === "") {
    alert("유통기한을 선택해 주세요.");
    return;
  }

  // API 주소가 아직 설정되지 않았다면 등록을 멈추고 안내합니다.
  if (CLASSIFY_API_URL === "") {
    alert("AI 분류 서버 주소를 api-config.js에 먼저 설정해 주세요.");
    return;
  }

  // AI가 응답하는 동안 버튼과 안내 문구를 바꿉니다.
  addButton.disabled = true;
  addButton.textContent = "AI가 분류하는 중...";
  aiResult.textContent = "음식 종류를 살펴보고 있어요...";

  try {
    // 음식 이름만 백엔드로 보냅니다. API 키는 브라우저에 없습니다.
    let response = await fetch(CLASSIFY_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ foodName: foodName })
    });

    let result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "AI 분류에 실패했어요.");
    }

    // AI가 돌려준 분류와 이모지를 음식 정보에 넣습니다.
    let food = {
      name: foodName,
      expiryDate: expiryDate,
      category: result.category,
      icon: result.icon
    };

    // 새 음식 정보를 배열의 마지막 자리에 저장합니다.
    foods[foods.length] = food;

    // 화면을 다시 그려 새 음식을 보여줍니다.
    showFoods();

    // 등록이 끝나면 입력칸을 비웁니다.
    foodNameInput.value = "";
    expiryDateInput.value = "";
    aiResult.textContent = "음식 이름을 입력하면 AI가 골라요";
  } catch (error) {
    // 연결 또는 AI 응답에 문제가 있을 때 알려줍니다.
    aiResult.textContent = "분류하지 못했어요. 다시 시도해 주세요.";
    alert(error.message);
  }

  // 성공하거나 실패한 뒤 버튼을 원래대로 돌립니다.
  addButton.disabled = false;
  addButton.textContent = "+ 냉장고에 추가";
}

function showFoods() {
  // 먼저 배열 안의 음식을 유통기한 날짜순으로 정렬합니다.
  // 날짜 입력칸의 값은 연도-월-일 순서이므로 글자 비교가 날짜순과 같습니다.
  for (let i = 0; i < foods.length; i++) {
    for (let j = i + 1; j < foods.length; j++) {
      if (foods[i].expiryDate > foods[j].expiryDate) {
        let savedFood = foods[i];
        foods[i] = foods[j];
        foods[j] = savedFood;
      }
    }
  }

  // 전에 화면에 표시했던 음식들을 지웁니다.
  fridgeItems.innerHTML = "";
  foodList.innerHTML = "";

  // 등록된 음식의 개수를 표시합니다.
  itemCount.textContent = foods.length + "개 보관 중";

  // 음식이 없으면 빈 안내문을 보여주고 함수를 끝냅니다.
  if (foods.length === 0) {
    fridgeEmptyNote.style.display = "block";
    emptyList.style.display = "block";
    return;
  }

  // 음식이 있으면 빈 안내문을 숨깁니다.
  fridgeEmptyNote.style.display = "none";
  emptyList.style.display = "none";

  // 정렬된 음식들의 버튼 코드를 두 개의 문자열에 차례대로 모읍니다.
  let fridgeHTML = "";
  let foodListHTML = "";

  for (let i = 0; i < foods.length; i++) {
    fridgeHTML += "<button type=\"button\" class=\"fridge-food\" id=\"fridge-food-" + i + "\"></button>";
    foodListHTML += "<button type=\"button\" class=\"food-row\" id=\"food-row-" + i + "\"></button>";
  }

  // 모아 둔 HTML을 각 영역에 한 번씩 넣습니다.
  fridgeItems.innerHTML = fridgeHTML;
  foodList.innerHTML = foodListHTML;

  // 화면에 만들어진 버튼에 음식 이름과 클릭 기능을 연결합니다.
  for (let i = 0; i < foods.length; i++) {
    let fridgeFood = document.getElementById("fridge-food-" + i);
    fridgeFood.textContent = foods[i].icon + " " + foods[i].name;

    // 냉장고 아이콘을 누르면 해당 음식을 구조 완료 처리합니다.
    fridgeFood.onclick = function () {
      rescueFood(i);
    };

    // 목록 버튼에 음식 정보와 클릭 기능을 넣습니다.
    let foodRow = document.getElementById("food-row-" + i);
    foodRow.textContent = foods[i].icon + "  " + foods[i].name + " / " + foods[i].category + " / 유통기한: " + foods[i].expiryDate;
    foodRow.onclick = function () {
      rescueFood(i);
    };
  }
}

function rescueFood(index) {
  // 음식 아이콘이나 목록을 누르면 기본 알림창을 보여줍니다.
  alert("냉장고에서 구조되었습니다!");

  // 선택한 음식을 배열에서 없앱니다.
  // 뒤에 있는 음식들을 한 칸씩 앞으로 옮깁니다.
  for (let i = index; i < foods.length - 1; i++) {
    foods[i] = foods[i + 1];
  }

  // 배열의 길이를 한 칸 줄입니다.
  foods.length = foods.length - 1;

  // 음식이 빠진 화면을 다시 그립니다.
  showFoods();
}

function showTodayAlerts() {
  if (foods.length === 0) {
    alert("등록한 음식이 아직 없어요.");
    return;
  }

  // 음식 목록은 유통기한이 빠른 순서로 정렬되어 있습니다.
  // 가장 먼저 먹으면 좋을 음식 세 개를 알림창에 보여줍니다.
  let message = "유통기한이 빠른 음식부터 확인해 보세요!";
  let showCount = foods.length;

  if (showCount > 3) {
    showCount = 3;
  }

  for (let i = 0; i < showCount; i++) {
    message += "\n" + (i + 1) + ". " + foods[i].icon + " " + foods[i].name;
    message += " - " + foods[i].expiryDate;
  }

  // 브라우저 기본 알림창으로 문장을 보여줍니다.
  alert(message);
}
