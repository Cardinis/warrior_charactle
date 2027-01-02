
document.addEventListener("DOMContentLoaded", () => {
  const characters = JSON.parse(document.getElementById("characters").textContent);
  
  const MenuButton = document.getElementById('mobile-menu-button');
  const Menu = document.getElementById('mobile-menu');

  const names = [...new Set(characters.map(c => c.name))];
  const input = document.getElementById("character-input");
  const list = document.getElementById("suggestions");
  const submitButton = document.getElementById("submit-button");
  const message = document.getElementById("message");
  const slots = document.querySelectorAll(".guess");

  const HINT_KEYS = ["hint_one", "hint_two", "hint_three", "hint_four", "hint_five", "final_hint"];
  const MAX_GUESSES = HINT_KEYS.length; 
  const TODAY = numberFromDate();
  const requested = Number(new URLSearchParams(location.search).get("day"));
  const PUZZLE = Number.isInteger(requested) && requested >= 1 && requested <= TODAY ? requested : TODAY;
  const IS_ARCHIVE = PUZZLE < TODAY;
  const STORAGE_KEY = saveKey("state", PUZZLE);

  let dailyCharacter = null;
  let hintSet = null;
  let guesses = [];
  let gameOver = false;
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
    if (e.key === "Enter" && (list.hidden || activeIndex < 0)) {
      e.preventDefault();
      closeList();
      submission();
      return;
    }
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


  let lastScrollTop = 0;
  const body = document.body;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
    if (currentScroll < 0) return;

    if (currentScroll > lastScrollTop) {
      body.classList.add('scroll-down');
    } 
    else {
      body.classList.remove('scroll-down');
    }

    lastScrollTop = currentScroll;
  });

// const LAUNCH_DATE = newDate("YYYY-MM-DD") <-------- UPDATE WHEN LAUNCHING
// launch jan 1 2027 or ur a bum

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

  function dailyString() {
    return formatDate(dateFromNumber(PUZZLE));

/* 
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`; 
*/
  }

  async function dailyCharacterLoader(){
    try{
      const response = await fetch('hints.json');
      const allHints = await response.json();
      // filter characters when adding new ones
      const playableCharacters = allHints.filter(h => HINT_KEYS.every(k => h[k] && h[k].trim()));
      if (playableCharacters.length === 0) {
        setMessage("No hints available yet.", "error");
        return;
      }

      const chosen = SCHEDULE[PUZZLE];
      hintSet = chosen !== undefined
        ? playableCharacters.find(h => String(h.id) === String(chosen))
        : playableCharacters[Math.floor(Mulberry32(dailyString()) * playableCharacters.length)];

      if (!hintSet) {
        setMessage(`Character ${chosen} is missing hints.`, "error");
        return;
      }
     dailyCharacter = characters.find(c => c.id === String(hintSet.id));

      if (!dailyCharacter) {
        setMessage("no character :-( ", "error");
        return;
      }

      initializeGame();
    }
    catch(error){
      console.log("unexpected error in dailyCharacterLoader", error);
      setMessage("Couldn't load hints.", "error");
    }
  }

  function initializeGame() {
    slots.forEach(s => s.textContent = "");
    showHint(0);
    
    const saved = loadState();
    for (const name of saved) {
      guesses.push(name);
      if (isCorrect(name)) {
        for (let i = 1; i < guesses.length; i++) showHint(i);
        return endGame(true);
      }
      if (guesses.length < MAX_GUESSES) showHint(guesses.length);
    }
    if (guesses.length >= MAX_GUESSES) return endGame(false);
  }

  function submission(){
    if(gameOver || !dailyCharacter) return;

    const raw = input.value.trim();
    if (!raw) return;

    const match = names.find(n => n.toLowerCase() === raw.toLowerCase());
    if (!match) {
      setMessage("Pick a character from the list.", "error");
      return;
    }

    if (guesses.some(g => g.toLowerCase() === match.toLowerCase())) {
      setMessage(`You already guessed ${match}.`, "error");
      return;
    }

    guesses.push(match);
    input.value = "";
    closeList();
    saveState();

    if(isCorrect(match)) return endGame(true);
    if(guesses.length >= MAX_GUESSES) return endGame(false);

    showHint(guesses.length);
    const remaining = MAX_GUESSES - guesses.length;
    setMessage(`Incorrect. ${remaining} ${remaining === 1 ? "guess" : "guesses"} left.`, "error");
    input.focus();
  }

  submitButton.addEventListener("click", submission);
  dailyCharacterLoader();

  function endGame(won) {
    gameOver = true;
    input.disabled = true;
    submitButton.disabled = true;
    closeList();
    
    for (let i = 0; i < MAX_GUESSES; i++) showHint(i);
    
    setMessage(`${won ? "Correct" : "Incorrect"}! ${endText()}`, won ? "win" : "lose");
    
    try { localStorage.setItem(saveKey("result", PUZZLE), won ? "win" : "loss"); } catch (e) {}
    shareResults(won);
  }

  function endText() {
    const followUp = IS_ARCHIVE
      ? "Try another puzzle from the archive!"
      : "Come back tomorrow for a new character!";
    return `The answer was ${dailyCharacter.name}. ${followUp}`;
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if(saved && saved.date === dailyString() && Array.isArray(saved.guesses)){
        return saved.guesses;
      }
    } catch(e){}
    return [];
  }

  function saveState() {
    try{
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: dailyString(), guesses }));
    } catch(e){}
  }

  function showHint(i){
    const label = i === MAX_GUESSES - 1 ? "Final Hint" : `Hint ${i + 1}`;
    slots[i].textContent = `${label}: ${hintSet[HINT_KEYS[i]]}`;
  }

  function setMessage(msg, type = "") {
    message.textContent = msg;
    message.className = "message" + (type ? " " + type : "");
  }

  function isCorrect(name) {
    return name.toLowerCase() === dailyCharacter.name.toLowerCase();
  }

  function shareResults(won) {

    const squares = Array.from({ length: MAX_GUESSES }, (_, i) => {
      if (i >= guesses.length) return "🟩"; 
      return isCorrect(guesses[i]) ? "🟩" : "🟥";
    }).join("");

    const count = guesses.length;

      const headline = won
      ? `Correct! You won in ${count} ${count === 1 ? "guess" : "guesses"}!`
      : "Out of guesses!";

    const textWin = `Warriordle #${PUZZLE}\n I got today's warriordle in ${count} ${count === 1 ? "guess" : "guesses"}!\n${squares}\n Play at https://cardinis.neocities.org/ !`;
    const textLose = `Warriordle #${PUZZLE}\n I didn't get today's warriordle :( \n${squares}\n Play at https://cardinis.neocities.org/ !`;
    const text = won ? textWin : textLose;

    const dialog = document.createElement("dialog");
    dialog.className = "results-dialog";
    dialog.setAttribute("aria-labelledby", "results-title");
    dialog.innerHTML = `
      <button type="button" class="results-close" aria-label="Close">&times;</button>
      <h3 id="results-title"></h3>
      <p class="results-answer"></p>
      <p class="archive-squares"></p>
      <p class="share-preview"></p>
      <button type="button" class="share-copy">Share</button>
      <p class="results-status" role="status"></p>`;

    dialog.querySelector("h3").textContent = headline;
    if(IS_ARCHIVE){    
      dialog.querySelector(".results-answer").textContent = `The answer was ${dailyCharacter.name}.`;
      dialog.querySelector(".archive-squares").textContent = `${squares}`;
    }
    else{
      dialog.querySelector(".results-answer").textContent =
        `The answer was ${dailyCharacter.name}. Come back tomorrow for a new character!`;
    }
  
    const status = dialog.querySelector(".results-status");


    dialog.querySelector(".results-close").addEventListener("click", () => dialog.close());
    dialog.querySelector(".share-copy").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = "Copied to clipboard!";
      } catch (e) {
        if (e.name !== "AbortError") status.textContent = "Couldn't share or copy results.";
      }
    });

    if (IS_ARCHIVE) {
      dialog.querySelectorAll(".share-preview, .share-copy, .results-status").forEach(el => el.remove());
    }
    
    document.body.appendChild(dialog);
    dialog.showModal();
  }
});



function menu_slide() {
  const open = document.getElementById("mobile-menu").classList.toggle("active");
  document.getElementById("menu-backdrop").classList.toggle("active", open);
  document.getElementById("menu-button").setAttribute("aria-expanded", open);
}
