(() => {
  if (!window.Quill) return;

  const quillEditorEl = document.querySelector('[data-quill-editor]');
  if (quillEditorEl) {
    const targetSelector = quillEditorEl.dataset.quillTarget;
    const target = document.querySelector(targetSelector);
    const modules = {
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['blockquote', 'code-block'],
        ['link'],
        ['clean'],
      ],
    };
    const quill = new window.Quill(quillEditorEl, {
      theme: 'snow',
      modules,
      placeholder: 'Craft your masterpiece...',
    });

    if (target) {
      const existingMarkdown = target.value || '';
      if (window.marked && existingMarkdown) {
        quill.clipboard.dangerouslyPasteHTML(
          window.marked.parse(existingMarkdown)
        );
      } else {
        quill.setText(existingMarkdown);
      }

      const turndown =
        window.TurndownService && new window.TurndownService();

      const syncMarkdown = () => {
        const html = quill.root.innerHTML;
        target.value = turndown ? turndown.turndown(html) : html;
      };

      quill.on('text-change', syncMarkdown);
      syncMarkdown();
    }
  }

  const previewEl = document.querySelector('[data-quill-preview]');
  if (previewEl) {
    new window.Quill(previewEl, {
      theme: 'bubble',
      placeholder: 'Use this optional space to capture thoughts before generating...',
      readOnly: false,
    });
  }
})();

