/* tierlist.js: tier list (moved out of tierlist.html). Member 3. */
/* XHTML 1.0 Strict has no data- attributes, so the script adds them. */
(function () {
  var labels = document.querySelectorAll('.tier-label');
  Array.prototype.forEach.call(labels, function (label) {
    var tier = label.textContent;
    label.setAttribute('data-tier', tier);
    label.setAttribute('aria-label', 'Place selected movie in tier ' + tier);
    label.nextElementSibling.setAttribute('data-zone', tier);
  });
  document.getElementById('pool').setAttribute('data-zone', 'pool');
})();

(function () {
  var MOVIES = [
    { id: "spiderman", title: "Spider-Man: No Way Home", src: "assets/images/spiderman.jpg" },
    { id: "avengers", title: "Avengers: Age of Ultron", src: "assets/images/avengers-ultron.jpg" },
    { id: "aquaman", title: "Aquaman", src: "assets/images/aquaman.jpg" },
    { id: "harry-potter", title: "Harry Potter and the Philosopher's Stone", src: "assets/images/harry-potter.jpg" },
    { id: "la-la-land", title: "La La Land", src: "assets/images/la-la-land.jpg", pos: "18% center" },
    { id: "asal-eswed", title: "Asal Eswed", src: "assets/images/asal-eswed.jpg" },
    { id: "blue-elephant", title: "The Blue Elephant", src: "assets/images/blue-elephant.jpg" },
    { id: "gaalatny-mogriman", title: "Gaalatny Mogriman", src: "assets/images/gaalatny-mogriman.jpg" }
  ];
  var KEY = "masreflix_tierlist";
  var zones = {}; document.querySelectorAll("[data-zone]").forEach(function (z) { zones[z.getAttribute("data-zone")] = z; });
  var placement = {};   // id -> zone name
  var selected = null, dragId = null;

  function load() {
    try { placement = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { placement = {}; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(placement)); } catch (e) {} }

  function makeItem(m) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "tier-item"; b.draggable = true; b.dataset.id = m.id;
    b.title = m.title; b.setAttribute("aria-label", m.title); b.setAttribute("aria-pressed", "false");
    var i = document.createElement("img"); i.src = m.src; i.alt = ""; if (m.pos) i.style.objectPosition = m.pos;
    b.appendChild(i);
    b.addEventListener("dragstart", function (e) { dragId = m.id; b.classList.add("dragging"); e.dataTransfer.setData("text/plain", m.id); e.dataTransfer.effectAllowed = "move"; });
    b.addEventListener("dragend", function () { dragId = null; b.classList.remove("dragging"); document.querySelectorAll(".over").forEach(function (z) { z.classList.remove("over"); }); });
    b.addEventListener("click", function () { select(selected === m.id ? null : m.id); });
    return b;
  }

  function render() {
    Object.keys(zones).forEach(function (k) { zones[k].innerHTML = ""; });
    MOVIES.forEach(function (m) {
      var z = zones[placement[m.id]] ? placement[m.id] : "pool";
      zones[z].appendChild(makeItem(m));
    });
    select(selected);
  }

  function select(id) {
    selected = id;
    document.querySelectorAll(".tier-item").forEach(function (b) {
      var on = b.dataset.id === id; b.classList.toggle("selected", on); b.setAttribute("aria-pressed", on);
    });
    Object.keys(zones).forEach(function (k) { zones[k].classList.toggle("armed", !!id); });
    document.getElementById("poolHint").textContent = id
      ? "Selected. Now click a tier (or this panel to move it back)."
      : "Drag posters out, or click one to select it.";
  }

  function place(id, zone) {
    if (!id) return;
    if (zone === "pool") delete placement[id]; else placement[id] = zone;
    selected = null; save(); render();
  }

  Object.keys(zones).forEach(function (name) {
    var z = zones[name];
    z.addEventListener("dragover", function (e) { e.preventDefault(); z.classList.add("over"); });
    z.addEventListener("dragleave", function () { z.classList.remove("over"); });
    z.addEventListener("drop", function (e) { e.preventDefault(); z.classList.remove("over"); place(e.dataTransfer.getData("text/plain") || dragId, name); });
    z.addEventListener("click", function (e) { if (selected && !e.target.closest(".tier-item")) place(selected, name); });
  });
  document.querySelectorAll(".tier-label").forEach(function (l) {
    l.addEventListener("click", function () { if (selected) place(selected, l.dataset.tier); });
  });
  document.getElementById("resetBtn").addEventListener("click", function () { placement = {}; selected = null; save(); render(); });

  load(); render();
})();
