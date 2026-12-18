    {
      const protectedPassages = [...document.querySelectorAll('[data-copy-guard]')];
      const notice = document.getElementById('copy-guard-notice');
      let noticeTimer;

      document.addEventListener('copy', event => {
        const target = event.target;
        if (target instanceof HTMLElement &&
            (target.matches('input, textarea') || target.isContentEditable)) return;

        const selection = window.getSelection();
        if (!selection || selection.isCollapsed) return;

        for (let i = 0; i < selection.rangeCount; i++) {
          const range = selection.getRangeAt(i);
          if (!protectedPassages.some(passage => range.intersectsNode(passage))) continue;

          event.preventDefault();
          notice.textContent = 'Copying is restricted for original site text. Reuse terms are listed under Copyright and reuse.';
          clearTimeout(noticeTimer);
          noticeTimer = window.setTimeout(() => { notice.textContent = ''; }, 6000);
          return;
        }
      });
    }
