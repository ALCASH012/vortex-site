(() => {
  'use strict';

  if (!window.matchMedia) return;

  const mobile = window.matchMedia('(max-width: 899px)');
  let dialog = null;
  let dialogObserver = null;
  let actionNode = null;
  let originalParent = null;
  let originalNextSibling = null;
  let frame = 0;

  function restoreAction() {
    if (!dialog || !actionNode) return;

    const head = dialog.querySelector('.vx-chat-thread-head');
    if (!head || !head.contains(actionNode)) return;

    let parent = originalParent;
    if (!parent || !parent.isConnected) {
      parent =
        dialog.querySelector('.vx-call-bar') ||
        dialog.querySelector('#vx-chat-call-mount');
    }
    if (!parent || !parent.isConnected) return;

    const next =
      originalNextSibling && originalNextSibling.parentNode === parent
        ? originalNextSibling
        : null;

    parent.insertBefore(actionNode, next);
  }

  function attachDialog(nextDialog) {
    if (nextDialog === dialog) return;

    restoreAction();

    if (dialogObserver) dialogObserver.disconnect();

    dialog = nextDialog;
    actionNode = null;
    originalParent = null;
    originalNextSibling = null;

    if (dialog) {
      dialogObserver = new MutationObserver(schedule);
      dialogObserver.observe(dialog, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'hidden']
      });
    }
  }

  function positionCallButton() {
    attachDialog(document.getElementById('vx-chat-dialog'));
    if (!dialog) return;

    if (!mobile.matches || !dialog.classList.contains('vx-chat-thread-open')) {
      restoreAction();
      return;
    }

    const head = dialog.querySelector('.vx-chat-thread-head');
    const actions = dialog.querySelector('.vx-call-actions');
    const close = head && head.querySelector('.vx-chat-thread-close');

    if (!head || !actions) return;

    if (actions !== actionNode) {
      restoreAction();
      actionNode = actions;
      originalParent = actions.parentNode;
      originalNextSibling = actions.nextSibling;
    }

    if (close && close.parentNode === head) {
      if (actions.parentNode !== head || actions.nextElementSibling !== close) {
        head.insertBefore(actions, close);
      }
    } else if (actions.parentNode !== head) {
      head.appendChild(actions);
    }
  }

  function schedule() {
    if (frame) return;

    frame = requestAnimationFrame(() => {
      frame = 0;
      positionCallButton();
    });
  }

  const pageObserver = new MutationObserver(() => {
    if (document.getElementById('vx-chat-dialog') !== dialog) schedule();
  });

  pageObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  if (mobile.addEventListener) {
    mobile.addEventListener('change', schedule);
  } else if (mobile.addListener) {
    mobile.addListener(schedule);
  }

  schedule();
})();
