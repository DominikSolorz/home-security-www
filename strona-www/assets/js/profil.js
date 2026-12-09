/* Mój profil — zmiana zdjęcia profilowego (awatar).
   Zdjęcie jest przycinane do kwadratu w przeglądarce i zapisywane
   tylko lokalnie (localStorage). Wymaga osobnej integracji z kontem:
   nic nie jest wysyłane na serwer. */
'use strict';
(function () {
  var AVATAR_KEY = 'hs-profil-avatar';
  var NAME_KEY = 'hs-profil-name';
  var MAX_BYTES = 5 * 1024 * 1024;
  var SIZE = 256;

  var nameInput = document.getElementById('profilNameInput');
  var nameHeading = document.getElementById('profilNameHeading');
  var avatarBtn = document.getElementById('avatarBtn');
  var avatarImg = document.getElementById('avatarImg');
  var avatarInitials = document.getElementById('avatarInitials');
  var avatarPlaceholderNote = document.getElementById('avatarPlaceholderNote');
  var avatarPreview = document.getElementById('avatarPreview');
  var avatarPreviewImg = document.getElementById('avatarPreviewImg');
  var avatarInput = document.getElementById('avatarInput');
  var changeBtn = document.getElementById('avatarChangeBtn');
  var removeBtn = document.getElementById('avatarRemoveBtn');
  var saveBtn = document.getElementById('avatarSaveBtn');
  var statusEl = document.getElementById('avatarStatus');
  var form = document.getElementById('profilForm');
  if (!avatarBtn || !avatarImg || !avatarInput) return;

  var pending = null; /* data URL nowego zdjęcia albo null (usunięcie) */
  var hasPending = false;
  var hasPendingName = false;

  /* Inicjały biorą się z imienia i nazwiska użytkownika, nie są wpisane na sztywno.
     Bez imienia pokazywany jest neutralny znak „?”. */
  function initialsFromName(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return (parts[0].charAt(0) + (parts[1] ? parts[1].charAt(0) : '')).toUpperCase();
  }
  function updateNameUI() {
    var name = nameInput ? nameInput.value.trim() : '';
    if (nameHeading) nameHeading.textContent = name || 'Użytkownik';
    if (avatarInitials) avatarInitials.textContent = initialsFromName(name);
  }

  function showPreview(dataUrl) {
    if (!avatarPreview || !avatarPreviewImg) return;
    avatarPreviewImg.src = dataUrl;
    avatarPreview.hidden = false;
  }
  function hidePreview() {
    if (!avatarPreview || !avatarPreviewImg) return;
    avatarPreviewImg.removeAttribute('src');
    avatarPreview.hidden = true;
  }

  function showPhoto(dataUrl) {
    avatarImg.src = dataUrl;
    avatarImg.hidden = false;
    avatarInitials.hidden = true;
    if (avatarPlaceholderNote) avatarPlaceholderNote.hidden = true;
  }
  function showInitials() {
    avatarImg.removeAttribute('src');
    avatarImg.hidden = true;
    avatarInitials.hidden = false;
    if (avatarPlaceholderNote) avatarPlaceholderNote.hidden = false;
  }
  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }
  function setSaveEnabled(enabled) {
    if (saveBtn) saveBtn.disabled = !enabled;
  }

  function loadSaved() {
    try {
      var savedName = window.localStorage.getItem(NAME_KEY);
      if (savedName && nameInput) nameInput.value = savedName;
    } catch (e) { /* brak dostępu do pamięci — imię zostaje puste */ }
    updateNameUI();
    try {
      var saved = window.localStorage.getItem(AVATAR_KEY);
      if (saved) showPhoto(saved);
    } catch (e) { /* brak dostępu do pamięci — awatar zostaje z inicjałami */ }
  }

  function openPicker() { avatarInput.click(); }

  function cropSquare(img) {
    var side = Math.min(img.naturalWidth, img.naturalHeight);
    var sx = Math.floor((img.naturalWidth - side) / 2);
    var sy = Math.floor((img.naturalHeight - side) / 2);
    var canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    var ctx = canvas.getContext('2d');
    ctx.drawImage(img, sx, sy, side, side, 0, 0, SIZE, SIZE);
    return canvas.toDataURL('image/jpeg', 0.9);
  }

  avatarInput.addEventListener('change', function () {
    var file = avatarInput.files && avatarInput.files[0];
    avatarInput.value = '';
    if (!file) return;
    if (!file.type || file.type.indexOf('image/') !== 0) {
      setStatus('Wybierz plik ze zdjęciem (np. JPG albo PNG).');
      return;
    }
    if (file.size > MAX_BYTES) {
      setStatus('Zdjęcie jest za duże — wybierz plik do 5 MB.');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        pending = cropSquare(img);
        hasPending = true;
        showPreview(pending);
        setSaveEnabled(true);
        setStatus('Podgląd nowego zdjęcia jest powyżej — kliknij „Zapisz zmiany”, aby je zachować.');
      };
      img.onerror = function () {
        setStatus('Nie udało się wczytać tego zdjęcia — wybierz inny plik.');
      };
      img.src = reader.result;
    };
    reader.onerror = function () {
      setStatus('Nie udało się wczytać tego zdjęcia — wybierz inny plik.');
    };
    reader.readAsDataURL(file);
  });

  avatarBtn.addEventListener('click', openPicker);
  if (changeBtn) changeBtn.addEventListener('click', openPicker);

  if (removeBtn) removeBtn.addEventListener('click', function () {
    pending = null;
    hasPending = true;
    hidePreview();
    setSaveEnabled(true);
    setStatus('Zdjęcie zostanie usunięte — wrócą inicjały. Kliknij „Zapisz zmiany”.');
  });

  if (nameInput) nameInput.addEventListener('input', function () {
    updateNameUI();
    hasPendingName = true;
    setSaveEnabled(true);
  });

  if (saveBtn) saveBtn.addEventListener('click', function () {
    if (!hasPending && !hasPendingName) return;
    try {
      if (hasPending) {
        if (pending) {
          window.localStorage.setItem(AVATAR_KEY, pending);
          showPhoto(pending);
        } else {
          window.localStorage.removeItem(AVATAR_KEY);
          showInitials();
        }
      }
      if (hasPendingName && nameInput) window.localStorage.setItem(NAME_KEY, nameInput.value.trim());
      setStatus('Zapisano — zmiany są zapisane tylko w tej przeglądarce. Zapis na koncie wymaga osobnej integracji.');
    } catch (e) {
      setStatus('Nie udało się zapisać zmian w tej przeglądarce — spróbuj mniejszy plik.');
      return;
    }
    hidePreview();
    hasPending = false;
    hasPendingName = false;
    setSaveEnabled(false);
  });

  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });

  loadSaved();
})();
