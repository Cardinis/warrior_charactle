document.addEventListener("DOMContentLoaded", () => {
  const characters = JSON.parse(document.getElementById("characters").textContent);

  const hintList = []
  const current = hints[0];
  
  const MenuButton = document.getElementById('mobile-menu-button');
  const Menu = document.getElementById('mobile-menu');

  const names = [...new Set(characters.map(c => c.name))];
  const input = document.getElementById("character-input");
  const list = document.getElementById("suggestions");
  let activeIndex = -1;

  //const characters = JSON.parse(document.getElementById("hints").textContent);

  function closeList() {
    list.hidden = true;
    list.innerHTML = "";
    activeIndex = -1;
  }

  function closeMenu() {
    mobileMenuButton.classList.remove('active');
    mobileMenu.classList.remove('active');
    if (menuBackdrop) menuBackdrop.classList.remove('active');
  }

  function selectName(name) {
    input.value = name;
    closeList();
    input.focus();
  }

  function setActive(index) {
    const items = list.children;
    if (!items.length) return;
    if (activeIndex >= 0) items[activeIndex].classList.remove("active");
    activeIndex = (index + items.length) % items.length;
    items[activeIndex].classList.add("active");
    items[activeIndex].scrollIntoView({ block: "nearest" });
  }

  function render(matches) {
    list.innerHTML = "";
    activeIndex = -1;
    if (!matches.length) {
      list.hidden = true;
      return;
    }
    matches.forEach(name => {
      const li = document.createElement("li");
      li.textContent = name;
      li.addEventListener("mousedown", e => {
        e.preventDefault();
        selectName(name);
      });
      list.appendChild(li);
    });
    list.hidden = false;
  }

  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    if (!query) return closeList();

    const starts = names.filter(n => n.toLowerCase().startsWith(query));
    const contains = names.filter(
      n => !n.toLowerCase().startsWith(query) && n.toLowerCase().includes(query)
    );
    render([...starts, ...contains].slice(0));
  });

  input.addEventListener("keydown", e => {
    if (list.hidden) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(activeIndex + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(activeIndex - 1); }
    else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      selectName(list.children[activeIndex].textContent);
    }
    else if (e.key === "Escape") closeList();
  });

  input.addEventListener("blur", closeList);
});

let lastScrollTop = 0;
const body = document.body;

window.addEventListener('scroll', () => {
  const currentScroll = window.pageYOffset || document.documentElement.scrollTop;

  // Prevent negative scrolling issues on iOS bounce
  if (currentScroll < 0) return;

  if (currentScroll > lastScrollTop) {
    // Scrolling down - hide bars
    body.classList.add('scroll-down');
  } else {
    // Scrolling up - show bars
    body.classList.remove('scroll-down');
  }

  lastScrollTop = currentScroll;
});


// MAIN GAME FUNCTION

// const LAUNCH_DATE = newDate("YYYY-MM-DD") <-------- UPDATE WHEN LAUNCHING
const LAUNCH_CHARACTER = 92;

function Mulberry32(seedString) {
    let seed = 0;
    for (let i = 0; i < seedString.length; i++) {
        seed = seedString.charCodeAt(i) + ((seed << 5) - seed);
    }

    let t = seed + 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

async function dailyWordLoader(){
  try{
    const response = await fetch('characters.json');
    const wordList = await response.json();
    const today = new Date();

    if (today === LAUNCH_DATE){
      dailyItem = wordList[LAUNCH_CHARACTER];
    }
    if (wordList.length === 0) return;

    const year = today.getFullYear();
    const month = string(today.getMonth() + 1).padStart(2, '0');
    const day = string(today.getDate().padStart(2, '0'));
    const dailySeedString = '${year}-${month}-${day}'

    const randomFloat = Mulberry32(dailySeedString);
    const randomIndex = Math.floor(randomFloat * wordList.length);
    const dailyItem = wordList[randomIndex];

    initializeGame(dailyItem);
  }
  catch{
    console.log("unexpected error in daily word list", error);
  }
}

function initializeGame(item) {

}


loadDailyWord();


/*
if(Menu && MenuButton){
  MenuButton.addEventListener('click', menu_slide() {
    MenuButton.classList.toggle('active');
    Menu.classList.toggle('active');
    if(menu)
  }

}
*/

