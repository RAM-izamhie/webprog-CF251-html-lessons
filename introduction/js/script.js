document.addEventListener("DOMContentLoaded", () => {
  const sayHeyBtn = document.getElementById("sayHeyBtn");
  const catModal = document.getElementById("catModal");
  const closeModal = document.getElementById("closeModal");
  const okBtn = document.getElementById("okBtn");
  const petBtn = document.getElementById("petBtn");
  const dialogText = document.getElementById("dialogText");
  const kaomoji = document.querySelector(".kaomoji");
  const glitterBg = document.getElementById("glitter-bg");

  // Open pop-out dialog
  sayHeyBtn.addEventListener("click", () => {
    catModal.classList.remove("hidden");
  });

  // Close pop-out dialog
  const closeDialog = () => catModal.classList.add("hidden");
  closeModal.addEventListener("click", closeDialog);
  okBtn.addEventListener("click", closeDialog);
  catModal.addEventListener("click", (e) => {
    if (e.target === catModal) closeDialog();
  });

  // Interactive cat pet button
  const messages = [
    { face: "(=^･ｪ･^=)", text: "Purr~ Thanks for the headpats! ✨🐾" },
    { face: "(=①ω①=)", text: "Meow! Wishing you a great day ahead! 💖" },
    { face: "(^・ω・^ )", text: "Kitty approves! Happy coding! 💻✨" }
  ];

  petBtn.addEventListener("click", () => {
    const pick = messages[Math.floor(Math.random() * messages.length)];
    kaomoji.textContent = pick.face;
    dialogText.textContent = pick.text;
  });

  // Light glitter sparkles in the background
  const sparkles = ["✨", "⋆", "✦"];
  for (let i = 0; i < 20; i++) {
    const span = document.createElement("span");
    span.className = "glitter";
    span.textContent = sparkles[i % sparkles.length];
    span.style.left = Math.random() * 100 + "vw";
    span.style.top = Math.random() * 100 + "vh";
    span.style.animationDelay = Math.random() * 3 + "s";
    glitterBg.appendChild(span);
  }
});
