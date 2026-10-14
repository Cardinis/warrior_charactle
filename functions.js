document.addEventListener("DOMContentLoaded", () => {
  const characters = JSON.parse(document.getElementById("characters").textContent);
  const names = [...new Set(characters.map(c => c.name))]; // dedupe repeated names
  const input = document.getElementById("character-input");
  const list = document.getElementById("suggestions");
  const MAX_RESULTS = 8;
  let activeIndex = -1;

  function closeList() {
    list.hidden = true;
    list.innerHTML = "";
    activeIndex = -1;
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
    activeIndex = (index + items.length) % items.length; // wrap around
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
      // mousedown fires before the input loses focus, so the click isn't lost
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
    render([...starts, ...contains].slice(0, MAX_RESULTS));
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
