document.getElementById('abrir').addEventListener('click', async () => {
  const aviso = document.getElementById('aviso');
  try {
    const [aba] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.scripting.executeScript({
      target: { tabId: aba.id },
      files: ['src/content/extract.js', 'src/content/reader.js']
    });
    window.close();
  } catch (e) {
    aviso.textContent = 'Não consegui abrir nesta página.';
  }
});
