
(() => {
  "use strict";

  // EDGE — estrutura nativa da Twitch
  const NOTICE = '[data-test-selector="user-notice-line"]';
  const REWARD_ICON = ".channel-points-reward-line__icon";

  // CHROME — estrutura alternativa
  const REWARD_PART = ".reward-part";

  // 7TV — marcador visual residual
  const SEVENTV_MARKER =
    ".seventv-reward-message-container.seventv-highlight";

  // Remove marcadores visuais do 7TV
  function removeSevenTVMarkers(root = document) {
    if (!(root instanceof Element || root instanceof Document)) return;

    if (root instanceof Element && root.matches(SEVENTV_MARKER)) {
      root.remove();
    }

    root.querySelectorAll(SEVENTV_MARKER).forEach(element => {
      element.remove();
    });
  }

  function removeCompleteLine(element) {
    let current = element;

    // Procura o contêiner com a barra lateral da Twitch
    for (let i = 0; i < 5 && current.parentElement; i++) {
      const parent = current.parentElement;

      const hasSideMarker = Array.from(parent.children).some(
        child => child.classList.contains("figxhx")
      );

      if (hasSideMarker) {
        parent.remove();
        return;
      }

      current = parent;
    }

    element.remove();
  }

  function process(root = document) {
    if (!(root instanceof Element || root instanceof Document)) return;

    // Remove marcador residual do 7TV
    removeSevenTVMarkers(root);

    // EDGE — lógica original, sem alterações
    const notices = [];

    if (root instanceof Element && root.matches(NOTICE)) {
      notices.push(root);
    }

    notices.push(...root.querySelectorAll(NOTICE));

    for (const notice of new Set(notices)) {
      if (notice.querySelector(REWARD_ICON)) {
        removeCompleteLine(notice);
      }
    }

    // CHROME — estrutura alternativa
    const rewards = [];

    if (root instanceof Element && root.matches(REWARD_PART)) {
      rewards.push(root);
    }

    rewards.push(...root.querySelectorAll(REWARD_PART));

    for (const reward of new Set(rewards)) {
      const validReward =
        reward.querySelector(".reward-username") &&
        reward.querySelector(".reward-name") &&
        reward.querySelector(".reward-cost") &&
        /\bredeemed\b/i.test(reward.textContent);

      if (validReward) {
        removeCompleteLine(reward);
      }
    }
  }

  // Processa mensagens existentes
  process();

  // Monitora alterações em tempo real
  const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node instanceof Element) {
          process(node);
        }
      }
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();
