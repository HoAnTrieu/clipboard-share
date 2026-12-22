/* MyClipboard - frontend */

const $ = (s) => document.querySelector(s);
const highlight = window.WklejkaHighlight || {
  highlightedTextWithLinks(text) {
    return { html: escapeHtml(text), asCode: false };
  },
};

// --- i18n ---

const i18n = {
  pl: {
    defaultBoard: 'Schowek',
    subtitle: 'schowek w sieci',
    placeholder: 'Wpisz lub wklej tekst tutaj...',
    hint: 'Ctrl+Enter = wy\u015blij \u00a0|\u00a0 Ctrl+V = wklej obrazek',
    draftOffline: 'Szkic zapisany lokalnie — wyślij po odzyskaniu połączenia.',
    send: 'Wy\u015blij',
    dropHere: 'Upu\u015b\u0107 obrazek tutaj',
    newTab: '+ Nowa karta',
    deleteTab: 'Usu\u0144 kart\u0119',
    confirmDelete: 'Usun\u0105\u0107 t\u0119 kart\u0119 i wszystkie jej wpisy?',
    tabNamePrompt: 'Nazwa nowej karty:',
    empty: 'Brak wpis\u00f3w. Dodaj tekst, obraz lub plik powy\u017cej.',
    image: 'Obrazek',
    text: 'Tekst',
    copy: 'Kopiuj',
    download: 'Pobierz',
    downloading: 'Pobieranie…',
    saveToFiles: 'Zachowaj w Plikach',
    downloadFailed: 'Nie udało się pobrać pliku. Spróbuj ponownie.',
    saveInSafari: 'Otwórz ten wpis w Safari, aby pobrać plik.',
    delete: 'Usu\u0144',
    copied: 'Skopiowano!',
    copyFailed: 'Nie uda\u0142o si\u0119 skopiowa\u0107',
    sendError: 'B\u0142\u0105d wysy\u0142ania: {message}',
    deleteError: 'B\u0142\u0105d usuwania',
    justNow: 'przed chwil\u0105',
    minutesAgo: '{count} min temu',
    hoursAgo: '{count} godz. temu',
    daysAgo: '{count} dn. temu',
    connected: 'Po\u0142\u0105czono',
    reconnecting: 'Roz\u0142\u0105czono \u2013 ponawiam...',
    file: 'Plik',
    attachFile: 'Za\u0142\u0105cz plik',
    uploading: 'Przesy\u0142anie...',
    confirmingUpload: 'Oczekiwanie na potwierdzenie serwera…',
    unconfirmedUpload: 'Brak potwierdzenia. Sprawdź pokój przed ponownym wysłaniem.',
    uploadFailed: 'Przesy\u0142anie nie powiod\u0142o si\u0119',
    retry: 'Pon\u00f3w',
    payloadTooLarge: 'Plik jest za du\u017cy',
    payloadTooLargeWithLimit: 'Plik jest za du\u017cy (maks. {maxSize})',
    pastedImage: 'Wklejony obrazek',
    dropHereFiles: 'Upu\u015b\u0107 pliki tutaj',
    newTabTitle: 'Nowa karta',
    boardNameLabel: 'Nazwa',
    expiresLabel: 'Wygasa po',
    expiresNever: 'Nigdy',
    expires1h: '1 godzinie',
    expires24h: '24 godzinach',
    expires7d: '7 dniach',
    expires30d: '30 dniach',
    create: 'Utw\u00f3rz',
    cancel: 'Anuluj',
    expiresIn: 'Wygasa {time}',
    notificationNewClip: 'Nowy wpis w {boardName}',
    showMore: 'Rozwiń',
    showLess: 'Zwiń',
    sure: 'Na pewno?',
    lock: 'Zablokuj',
    unlock: 'Odblokuj',
    unlockTitle: 'Odblokuj kart\u0119',
    unlockPrompt: 'Wpisz "{name}" aby odblokowa\u0107:',
    boardLocked: 'Karta jest zablokowana',
    themeAuto: 'Auto',
    themeDark: 'Ciemny',
    themeLight: 'Jasny',
    themeToggleLabel: 'Zmie\u0144 motyw',
    settings: 'Ustawienia',
    expiryMinutes: '{count} min',
    expiryHours: '{count} godz.',
    expiryDays: '{count} dn.',
    searchPlaceholder: 'Szukaj wpisów',
    noSearchResults: 'Brak wyników.',
    edit: 'Edytuj',
    save: 'Zapisz',
    link: 'Link',
    linkCopied: 'Skopiowano link',
    editError: 'Błąd edycji',
    loading: 'Ładowanie…',
    loadingClips: 'Ładowanie wpisów…',
    offline: 'Brak połączenia z siecią',
    syncError: 'Błąd synchronizacji',
    httpSync: 'Synchronizacja przez HTTP',
    secureWarning: 'Połączenie nie jest szyfrowane. Kopiowanie, powiadomienia i instalacja aplikacji mogą być niedostępne. Otwórz MyClipboard przez HTTPS.',
    notificationsEnable: 'Włącz powiadomienia',
    notificationsOn: 'Powiadomienia włączone',
    notificationsBlocked: 'Powiadomienia zablokowane',
    typeFilter: 'Typ',
    typeAll: 'Wszystkie',
    typeImages: 'Obrazki',
    typeFiles: 'Pliki',
    results: '{visible} z {total}',
    boardMenu: 'Zarządzaj kartą {name}',
    manageBoard: 'Zarządzaj kartą: {name}',
    saveName: 'Zapisz nazwę',
    close: 'Zamknij',
    moveLeft: 'W lewo',
    moveRight: 'W prawo',
    moveGroup: 'Zmień pozycję karty',
    lockedBadge: 'Chroniona przed zmianami',
    previewLoad: 'Pokaż podgląd linku',
    previewPrivacy: 'Podgląd pobierze dane wskazanej strony',
    previewFailed: 'Nie udało się pobrać podglądu',
    openImage: 'Otwórz obraz w nowej karcie',
    loadPreview: 'Wczytaj podgląd pliku',
    newClipAnnounce: 'Nowy wpis w karcie {boardName}',
    copyFallback: 'Skopiuj tekst z pola poniżej:',
    boardUpdateError: 'Nie udało się zmienić karty',
    boardDeleteError: 'Nie udało się usunąć karty',
    addClip: 'Dodaj wpis',
    clipsLabel: 'Wpisy',
    loadMore: 'Wczytaj więcej',
    loadedMore: 'Wczytano {count} kolejnych wpisów',
    select: 'Zaznacz',
    finishSelection: 'Zakończ zaznaczanie',
    selectAllVisible: 'Zaznacz wszystkie wczytane',
    selectedCount: 'Zaznaczono: {count}',
    bulkDelete: 'Usuń zaznaczone',
    bulkConfirm: 'Usunąć zaznaczone wpisy ({count})?',
    bulkDeleted: 'Usunięto wpisy: {count}',
    bulkError: 'Nie udało się usunąć zaznaczonych wpisów',
    pinned: 'Przypięty',
    pin: 'Przypnij',
    unpin: 'Odepnij',
    expiryAction: 'Wygasanie',
    clipExpiryTitle: 'Wygasanie wpisu',
    expiryNewDeadline: 'Nowy termin',
    expiryUnchanged: 'Bez zmian',
    expiryCurrentNever: 'Ten wpis nie wygasa.',
    clipUnavailable: 'Wpis wygasł lub został usunięty.',
    share: 'Udostępnij',
    shareTitle: 'Wpis z MyClipboard',
    shareDialogTitle: 'Udostępnij wpis',
    shareDescription: 'Zeskanuj kod QR na innym urządzeniu albo skopiuj bezpośredni link.',
    shareQrAlt: 'Kod QR prowadzący do tego wpisu',
    shareQrLoading: 'Generowanie kodu QR…',
    shareQrError: 'Nie udało się wczytać kodu QR.',
    shareLinkLabel: 'Link do wpisu',
    nativeShare: 'Udostępnij systemowo',
    copyLink: 'Kopiuj link',
    shareError: 'Nie udało się udostępnić linku',
    storage: 'Pamięć',
    storageTitle: 'Pamięć i konserwacja',
    storageLoading: 'Ładowanie informacji o pamięci…',
    storageUsed: 'Użyto {used} z {max} ({percent}%)',
    boardsCount: 'Karty',
    clipsCount: 'Wpisy',
    connectionsCount: 'Połączenia na żywo',
    perBoardLimit: 'Limit wpisów na kartę',
    totalLimit: 'Łączny limit wpisów',
    refresh: 'Odśwież',
    exportBackup: 'Eksportuj metadane',
    exportNote: 'Eksport nie zawiera plików. Pełny backup wolumenu opisano w dokumentacji wdrożenia.',
    cleanupTitle: 'Porządkowanie',
    cleanupScope: 'Zakres',
    currentBoardScope: 'Bieżąca karta',
    allBoardsScope: 'Wszystkie karty',
    olderThan: 'Starsze niż',
    daysCount: '{count} dni',
    cleanupPreview: 'Sprawdź, co zostanie usunięte',
    cleanupPreviewResult: 'Do usunięcia: {count} elementów · możliwe do odzyskania: {bytes}',
    cleanupBreakdown: 'Karty: {boards} · wpisy: {clips} · osierocone pliki: {orphans}',
    cleanupConfirm: 'Potwierdź usunięcie',
    cleanupConfirmPrompt: 'Trwale usunąć {count} elementów i odzyskać około {bytes}?',
    cleanupDone: 'Usunięto {count} elementów · odzyskano {bytes}',
    cleanupError: 'Nie udało się wykonać porządkowania',
    statusError: 'Nie udało się pobrać informacji o pamięci',
  },
  en: {
    defaultBoard: 'Clipboard',
    boardPassword: 'Private room',
    boardPasswordPrompt: "Enter this room's password. Other people still cannot see it.",
    roomPasswordLabel: 'New room password',
    saveRoomPassword: 'Change room password',
    roomPasswordSaved: 'Room password updated',
    roomPasswordTooShort: 'Room password must be at least 4 characters',
    loginUsername: 'Username',
    loginPassword: 'Password',
    loginBtn: 'Login',
    logoutBtn: 'Logout',
    invalidCredentials: 'Invalid credentials',
    subtitle: 'shared clipboard',
    placeholder: 'Type or paste text here...',
    hint: 'Ctrl+Enter = send \u00a0|\u00a0 Ctrl+V = paste image',
    draftOffline: 'Draft saved locally — send it when the connection returns.',
    send: 'Send',
    dropHere: 'Drop image here',
    newTab: '+ New tab',
    deleteTab: 'Delete tab',
    confirmDelete: 'Delete this tab and all its entries?',
    tabNamePrompt: 'New tab name:',
    empty: 'No entries. Add text, an image, or a file above.',
    image: 'Image',
    text: 'Text',
    copy: 'Copy',
    download: 'Download',
    downloading: 'Downloading…',
    saveToFiles: 'Save to Files',
    downloadFailed: 'Could not download the file. Try again.',
    saveInSafari: 'Open this clip in Safari to download the file.',
    delete: 'Delete',
    copied: 'Copied!',
    copyFailed: 'Failed to copy',
    sendError: 'Send error: {message}',
    deleteError: 'Delete error',
    justNow: 'just now',
    minutesAgo: '{count} min ago',
    hoursAgo: '{count} hrs ago',
    daysAgo: '{count} days ago',
    connected: 'Connected',
    reconnecting: 'Disconnected \u2013 reconnecting...',
    file: 'File',
    attachFile: 'Attach file',
    uploading: 'Uploading...',
    confirmingUpload: 'Waiting for server confirmation…',
    unconfirmedUpload: 'No confirmation. Check the room before retrying.',
    uploadFailed: 'Upload failed',
    retry: 'Retry',
    payloadTooLarge: 'File is too large',
    payloadTooLargeWithLimit: 'File is too large (max {maxSize})',
    pastedImage: 'Pasted image',
    dropHereFiles: 'Drop files here',
    newTabTitle: 'New tab',
    boardNameLabel: 'Name',
    expiresLabel: 'Expires after',
    expiresNever: 'Never',
    expires1h: '1 hour',
    expires24h: '24 hours',
    expires7d: '7 days',
    expires30d: '30 days',
    create: 'Create',
    cancel: 'Cancel',
    expiresIn: 'Expires {time}',
    notificationNewClip: 'New clip in {boardName}',
    showMore: 'Show more',
    showLess: 'Show less',
    sure: 'Sure?',
    lock: 'Lock',
    unlock: 'Unlock',
    unlockTitle: 'Unlock tab',
    unlockPrompt: 'Type "{name}" to unlock:',
    boardLocked: 'Board is locked',
    themeAuto: 'Auto',
    themeDark: 'Dark',
    themeLight: 'Light',
    themeToggleLabel: 'Toggle theme',
    settings: 'Settings',
    expiryMinutes: '{count} min',
    expiryHours: '{count}h',
    expiryDays: '{count}d',
    searchPlaceholder: 'Search clips',
    noSearchResults: 'No matches.',
    edit: 'Edit',
    save: 'Save',
    link: 'Link',
    linkCopied: 'Link copied',
    editError: 'Edit failed',
    loading: 'Loading…',
    loadingClips: 'Loading clips…',
    offline: 'No network connection',
    syncError: 'Sync failed',
    httpSync: 'Syncing via HTTP',
    secureWarning: 'This connection is not encrypted. Copying, notifications, and app installation may be unavailable. Open MyClipboard over HTTPS.',
    notificationsEnable: 'Enable notifications',
    notificationsOn: 'Notifications enabled',
    notificationsBlocked: 'Notifications blocked',
    typeFilter: 'Type',
    typeAll: 'All',
    typeImages: 'Images',
    typeFiles: 'Files',
    results: '{visible} of {total}',
    boardMenu: 'Manage tab {name}',
    manageBoard: 'Manage tab: {name}',
    saveName: 'Save name',
    close: 'Close',
    moveLeft: 'Move left',
    moveRight: 'Move right',
    moveGroup: 'Change tab position',
    lockedBadge: 'Protected from changes',
    previewLoad: 'Show link preview',
    previewPrivacy: 'Preview will fetch data from the linked website',
    previewFailed: 'Could not load preview',
    openImage: 'Open image in a new tab',
    loadPreview: 'Load file preview',
    newClipAnnounce: 'New clip in tab {boardName}',
    copyFallback: 'Copy the text from the field below:',
    boardUpdateError: 'Could not update tab',
    boardDeleteError: 'Could not delete tab',
    addClip: 'Add clip',
    clipsLabel: 'Clips',
    loadMore: 'Load more',
    loadedMore: 'Loaded {count} more clips',
    select: 'Select',
    finishSelection: 'Finish selecting',
    selectAllVisible: 'Select all loaded clips',
    selectedCount: 'Selected: {count}',
    bulkDelete: 'Delete selected',
    bulkConfirm: 'Delete the selected clips ({count})?',
    bulkDeleted: 'Deleted clips: {count}',
    bulkError: 'Could not delete selected clips',
    pinned: 'Pinned',
    pin: 'Pin',
    unpin: 'Unpin',
    expiryAction: 'Expiry',
    clipExpiryTitle: 'Clip expiry',
    expiryNewDeadline: 'New expiry',
    expiryUnchanged: 'No change',
    expiryCurrentNever: 'This clip does not expire.',
    clipUnavailable: 'This clip has expired or was deleted.',
    share: 'Share',
    shareTitle: 'MyClipboard clip',
    shareDialogTitle: 'Share clip',
    shareDescription: 'Scan the QR code on another device or copy the direct link.',
    shareQrAlt: 'QR code linking to this clip',
    shareQrLoading: 'Generating QR code…',
    shareQrError: 'Could not load the QR code.',
    shareLinkLabel: 'Clip link',
    nativeShare: 'Share with device',
    copyLink: 'Copy link',
    shareError: 'Could not share the link',
    storage: 'Storage',
    storageTitle: 'Storage and maintenance',
    storageLoading: 'Loading storage information…',
    storageUsed: 'Used {used} of {max} ({percent}%)',
    boardsCount: 'Boards',
    clipsCount: 'Clips',
    connectionsCount: 'Realtime connections',
    perBoardLimit: 'Clip limit per board',
    totalLimit: 'Total clip limit',
    refresh: 'Refresh',
    exportBackup: 'Export metadata',
    exportNote: 'Includes private room text, but not files or credentials. Back up the entire data directory for a full restore.',
    cleanupTitle: 'Cleanup',
    cleanupScope: 'Scope',
    currentBoardScope: 'Current board',
    allBoardsScope: 'All boards',
    olderThan: 'Older than',
    daysCount: '{count} days',
    cleanupPreview: 'Check what will be deleted',
    cleanupPreviewResult: 'To delete: {count} items · potentially reclaim: {bytes}',
    cleanupBreakdown: 'Boards: {boards} · clips: {clips} · orphan files: {orphans}',
    cleanupConfirm: 'Confirm deletion',
    cleanupConfirmPrompt: 'Permanently delete {count} items and reclaim about {bytes}?',
    cleanupDone: 'Deleted {count} items · reclaimed {bytes}',
    cleanupError: 'Cleanup failed',
    statusError: 'Could not load storage information',
  }
};

const supportedLanguages = Object.keys(i18n);
const lang = normalizeLanguage(new URLSearchParams(location.search).get('lang')) || 'en';
const clipDateFormatter = new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeStyle: 'medium' });
document.documentElement.lang = lang;
var currentUser = null;

function normalizeLanguage(value) {
  if (!value) return null;
  const normalized = value.toLowerCase();
  const base = normalized.split('-')[0];
  if (supportedLanguages.includes(normalized)) return normalized;
  if (supportedLanguages.includes(base)) return base;
  return null;
}

function t(key, params = {}) {
  const template = (i18n[lang] || i18n.en)[key] || key;
  return Object.entries(params).reduce((text, [name, value]) => {
    return text.replaceAll(`{${name}}`, value == null ? '' : String(value));
  }, template);
}

function updateStaticTexts() {
  $('.subtitle').textContent = t('subtitle');
  $('.skip-link').textContent = lang === 'pl' ? 'Przejdź do treści' : 'Skip to content';
  $('#text-input').placeholder = t('placeholder');
  $('.hint').textContent = t('hint');
  $('#send-btn').textContent = t('send');
  $('.drop-overlay-content p').textContent = t('dropHereFiles');
  $('#file-btn').textContent = t('attachFile');
  $('#search-input').placeholder = t('searchPlaceholder');
  $('#add-board-btn').textContent = t('newTab');
  $('#add-board-btn').setAttribute('aria-label', t('newTab').replace(/^\+\s*/, ''));
  $('#header-menu-toggle').setAttribute('aria-label', t('settings'));
  $('#retry-btn').textContent = t('retry');
  $('#type-filter-label').textContent = t('typeFilter');
  const filter = $('#type-filter');
  filter.options[0].textContent = t('typeAll');
  filter.options[1].textContent = t('text');
  filter.options[2].textContent = t('typeImages');
  filter.options[3].textContent = t('typeFiles');
  $('#composer-heading').textContent = t('addClip');
  $('#clips').setAttribute('aria-label', t('clipsLabel'));
  // Modal texts
  $('#modal-title').textContent = t('newTabTitle');
  $('#modal-name-label').textContent = t('boardNameLabel');
  $('#unlock-name-label').textContent = t('boardNameLabel');
  $('#modal-expires-label').textContent = t('expiresLabel');
  $('#modal-cancel').textContent = t('cancel');
  $('#modal-create').textContent = t('create');
  const sel = $('#modal-expires');
  sel.options[0].textContent = t('expiresNever');
  sel.options[1].textContent = t('expires1h');
  sel.options[2].textContent = t('expires24h');
  sel.options[3].textContent = t('expires7d');
  sel.options[4].textContent = t('expires30d');
  $('#manage-name-label').textContent = t('boardNameLabel');
  $('#manage-save').textContent = t('saveName');
  $('#manage-left').textContent = `← ${t('moveLeft')}`;
  $('#manage-right').textContent = `${t('moveRight')} →`;
  $('.move-actions').setAttribute('aria-label', t('moveGroup'));
  $('#manage-delete').textContent = t('deleteTab');
  $('#manage-close').textContent = t('close');
  if ($('#manage-password-label')) $('#manage-password-label').textContent = t('roomPasswordLabel');
  if ($('#manage-password-save')) $('#manage-password-save').textContent = t('saveRoomPassword');
  $('#selection-toggle').textContent = t('select');
  $('#select-all-label').textContent = t('selectAllVisible');
  $('#bulk-delete').textContent = t('bulkDelete');
  $('#load-more').textContent = t('loadMore');
  $('#clip-expiry-title').textContent = t('clipExpiryTitle');
  $('#clip-expiry-label').textContent = t('expiryNewDeadline');
  $('#clip-expiry-cancel').textContent = t('cancel');
  $('#clip-expiry-save').textContent = t('save');
  const expiry = $('#clip-expiry-value');
  expiry.options[0].textContent = t('expiryUnchanged');
  expiry.options[1].textContent = t('expiresNever');
  expiry.options[2].textContent = t('expires1h');
  expiry.options[3].textContent = t('expires24h');
  expiry.options[4].textContent = t('expires7d');
  expiry.options[5].textContent = t('expires30d');
  $('#share-title').textContent = t('shareDialogTitle');
  $('#share-description').textContent = t('shareDescription');
  $('#share-qr').alt = t('shareQrAlt');
  $('#share-link-label').textContent = t('shareLinkLabel');
  $('#share-native').textContent = t('nativeShare');
  $('#share-copy').textContent = t('copyLink');
  $('#share-close').textContent = t('close');
  $('#storage-btn').textContent = t('storage');
  $('#storage-title').textContent = t('storageTitle');
  $('#storage-refresh').textContent = t('refresh');
  $('#storage-export').textContent = t('exportBackup');
  $('#storage-backup-note').textContent = t('exportNote');
  $('#cleanup-title').textContent = t('cleanupTitle');
  $('#cleanup-scope-label').textContent = t('cleanupScope');
  $('#cleanup-scope').options[0].textContent = t('currentBoardScope');
  $('#cleanup-scope').options[1].textContent = t('allBoardsScope');
  $('#cleanup-age-label').textContent = t('olderThan');
  $('#cleanup-age').options[0].textContent = t('daysCount', { count: 7 });
  $('#cleanup-age').options[1].textContent = t('daysCount', { count: 30 });
  $('#cleanup-age').options[2].textContent = t('daysCount', { count: 90 });
  $('#cleanup-preview').textContent = t('cleanupPreview');
  $('#cleanup-confirm').textContent = t('cleanupConfirm');
  $('#storage-close').textContent = t('close');
}

// --- Dark mode ---

let themeMode = localStorage.getItem('wklejka-theme') || 'auto';

function applyTheme() {
  if (themeMode === 'auto') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = prefersDark ? 'dark' : 'light';
  } else {
    document.documentElement.dataset.theme = themeMode;
  }
  updateThemeToggle();
  // Update theme-color meta for standalone PWA status bar
  const isDark = document.documentElement.dataset.theme === 'dark';
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', isDark ? '#1e293b' : '#ffffff');
  });
}

function initTheme() {
  applyTheme();
}

function toggleTheme() {
  const order = ['auto', 'dark', 'light'];
  themeMode = order[(order.indexOf(themeMode) + 1) % 3];
  if (themeMode === 'auto') {
    localStorage.removeItem('wklejka-theme');
  } else {
    localStorage.setItem('wklejka-theme', themeMode);
  }
  applyTheme();
}

function updateThemeToggle() {
  const btn = $('#theme-toggle');
  if (!btn) return;
  const labels = { auto: t('themeAuto'), dark: t('themeDark'), light: t('themeLight') };
  btn.textContent = labels[themeMode];
  btn.setAttribute('aria-label', `${t('themeToggleLabel')}: ${labels[themeMode]}`);
}

// --- State ---

let boards = [];

function mergeBoardFromEvent(existing, incoming, { unlocksRevoked = false } = {}) {
  if (!incoming) return existing;
  // The server sends a full board and omits `locked` when it is false.
  // Only the room password grant belongs to this browser session.
  return {
    ...incoming,
    unlocked: unlocksRevoked ? false : Boolean(existing?.unlocked),
  };
}
let currentBoardId = 'default';
let clips = [];
let ws;
let sessionActive = false;
let fallback = null;
let handshakeTimer;
let stableTimer;
let retryDelay = 2000;
let syncPromise = null;
let syncQueued = false;
let lastSyncAt = 0;
let clipStateVersion = 0;
let loadClipsRequestId = 0;
let loadedClipsQueryKey = null;
const unreadCounts = {};
let hiddenClipCount = 0;
let isDraggingTab = false;
const clipViews = new WeakMap();
let renderedBoardIds = new Set();
const linkPreviewCache = new Map();
let searchQuery = '';
let focusedClipHash = '';
let clipTypeFilter = 'all';
let wsReconnectTimer = null;
let manageBoardId = null;
let initialClipsLoaded = false;
let initialBoardsLoaded = false;
const CLIPS_PAGE_SIZE = 50;
let nextClipsCursor = null;
let totalClips = 0;
let clipsLoadingMore = false;
let searchDebounceTimer = null;
let wsReconcileTimer = null;
let wsReconcileFocus = null;
let selectionMode = false;
const selectedClipIds = new Set();
let bulkDeleteLimit = 100;
let expiryClipContext = null;
const textSendInFlightBoards = new Set();
let shareClipContext = null;
let cleanupPreviewState = null;
let cleanupPreviewVersion = 0;
const dialogOpeners = new WeakMap();
const dialogFocusFallbacks = new WeakMap();
const connectionState = {
  api: 'loading',
  ws: 'connecting',
  message: '',
};
const DRAFTS_STORAGE_KEY = 'wklejka-drafts-v1';
const uploadTasks = new Map();
const activeDownloadButtons = new Map();
let filePickerBoardId = null;

let drafts = {};

function draftStorageKey() {
  // Older drafts have no owner. Never assign them to the next account to sign in.
  return currentUser?.id ? `${DRAFTS_STORAGE_KEY}:${currentUser.id}` : DRAFTS_STORAGE_KEY;
}

function readDrafts() {
  try {
    const value = JSON.parse(localStorage.getItem(draftStorageKey()) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function draftFor(boardId) {
  return typeof drafts[boardId] === 'string' ? drafts[boardId] : '';
}

function saveDraft(boardId, value) {
  if (!sessionActive || !boardId) return;
  if (value) drafts[boardId] = value;
  else delete drafts[boardId];
  try {
    localStorage.setItem(draftStorageKey(), JSON.stringify(drafts));
  } catch {
    // A draft remaining in memory is still preferable to clearing the editor.
  }
}

function restoreDraft(boardId) {
  const textarea = $('#text-input');
  textarea.value = draftFor(boardId);
  textarea.style.height = 'auto';
  textarea.style.height = Math.min(textarea.scrollHeight, 300) + 'px';
  updateComposerState();
}

function selectBoard(boardId, { clearHash = true, scrollToTop = true } = {}) {
  const board = boards.find(item => item.id === boardId);
  if (!board) return false;
  if (board?.hasPassword && !board.unlocked) {
    openBoardPasswordModal(boardId);
    return false;
  }
  if (!boardId || boardId === currentBoardId) return false;
  clearTimeout(searchDebounceTimer);
  if (boards.some(item => item.id === currentBoardId)) saveDraft(currentBoardId, $('#text-input').value);
  resetCleanupPreview();
  setSelectionMode(false);
  currentBoardId = boardId;
  clips = [];
  loadedClipsQueryKey = null;
  totalClips = 0;
  nextClipsCursor = null;
  restoreDraft(boardId);
  renderUploads();
  if (clearHash && location.hash.startsWith('#clip=')) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  unreadCounts[boardId] = 0;
  updateTitle();
  renderTabs();
  renderBoardSummary();
  loadClips(boardId).catch(error => {
    if (isBoardPasswordRequired(error)) {
      openBoardPasswordModal(boardId);
      return;
    }
    showToast(error.message || t('syncError'));
  });
  if (scrollToTop) {
    requestAnimationFrame(() => $('#main-content').scrollIntoView({ block: 'start' }));
  }
  return true;
}

function renderConnectionStatus() {
  if (!sessionActive) return clearConnectionStatus();
  const status = $('#status');
  const text = $('#status-text');
  const retry = $('#retry-btn');
  if (!status || !text || !retry) return;

  let mode = 'online';
  let label = t('connected');
  if (!navigator.onLine) {
    mode = 'offline';
    label = t('offline');
  } else if (connectionState.api === 'loading') {
    mode = 'connecting';
    label = t('loading');
  } else if (connectionState.api === 'error') {
    mode = 'error';
    label = connectionState.message || t('syncError');
  } else if (fallback?.error) {
    mode = 'error';
    label = t('syncError');
  } else if (connectionState.ws !== 'online') {
    mode = 'connecting';
    label = fallback?.revision ? t('httpSync') : t('reconnecting');
  }

  status.className = `connection-status ${mode}`;
  status.querySelector('.status-dot')?.removeAttribute('hidden');
  text.removeAttribute('hidden');
  text.textContent = label;
  status.title = label;
  retry.hidden = mode === 'online' || connectionState.api === 'loading';
}

function setApiState(state, message = '') {
  connectionState.api = state;
  connectionState.message = message;
  renderConnectionStatus();
}

function setWsState(state) {
  connectionState.ws = state;
  renderConnectionStatus();
}

function clearConnectionStatus() {
  const status = $('#status');
  const text = $('#status-text');
  const retry = $('#retry-btn');
  if (!status || !text || !retry) return;
  status.className = 'connection-status';
  text.textContent = '';
  text.setAttribute('hidden', '');
  status.querySelector('.status-dot')?.setAttribute('hidden', '');
  retry.hidden = true;
}

function handleAuthenticationExpired() {
  sessionActive = false;
  currentUser = null;
  stopSessionRetry();
  drafts = {};
  stopRealtime();
  syncPromise = null;
  syncQueued = false;
  roomAccessVersion++;
  loadClipsRequestId++;
  pendingUnlock = null;
  clearTimeout(wsReconcileTimer);
  wsReconcileFocus = null;
  clearTimeout(searchDebounceTimer);
  searchQuery = '';
  clipTypeFilter = 'all';
  $('#search-input').value = '';
  $('#type-filter').value = 'all';
  focusedClipHash = '';
  if (clipTargetFromHash()) history.replaceState(null, '', location.pathname + location.search);
  for (const dialog of document.querySelectorAll('dialog[open]')) closeDialog(dialog);
  boards = [];
  clips = [];
  currentBoardId = 'default';
  loadedClipsQueryKey = null;
  initialBoardsLoaded = initialClipsLoaded = false;
  nextClipsCursor = null;
  clipsLoadingMore = false;
  totalClips = hiddenClipCount = 0;
  for (const id of Object.keys(unreadCounts)) delete unreadCounts[id];
  updateTitle();
  selectionMode = false;
  selectedClipIds.clear();
  activeDownloadButtons.clear();
  textSendInFlightBoards.clear();
  linkPreviewCache.clear();
  filePickerBoardId = null;
  resetCleanupPreview();
  $('#clips').replaceChildren();
  $('#tabs').replaceChildren();
  $('#users-list').replaceChildren();
  $('#result-count').textContent = '';
  $('#board-heading').textContent = '';
  $('#board-badges').replaceChildren();
  $('#share-link').value = '';
  $('#text-input').value = '';
  for (const field of document.querySelectorAll('input[type=password]')) field.value = '';
  for (const task of uploadTasks.values()) task.request?.abort();
  uploadTasks.clear();
  renderUploads();
  setWsState('offline');
  applySessionUi();
  showLogin();
}

function announce(message) {
  const region = $('#realtime-announcer');
  if (!region) return;
  region.textContent = '';
  requestAnimationFrame(() => { region.textContent = message; });
}

function showSecureContextWarning() {
  const warning = $('#secure-warning');
  const loopback = ['localhost', '127.0.0.1', '::1', '[::1]'].includes(location.hostname);
  const shouldWarn = !window.isSecureContext && !loopback;
  warning.hidden = !shouldWarn;
  if (shouldWarn) warning.textContent = t('secureWarning');
}

function updateNotificationButton() {
  const button = $('#notification-btn');
  if (!button) return;
  if (!('Notification' in window) || !window.isSecureContext) {
    button.hidden = true;
    return;
  }
  button.hidden = false;
  if (Notification.permission === 'granted') {
    button.textContent = t('notificationsOn');
    button.disabled = true;
  } else if (Notification.permission === 'denied') {
    button.textContent = t('notificationsBlocked');
    button.disabled = true;
  } else {
    button.textContent = t('notificationsEnable');
    button.disabled = false;
  }
}

function setHeaderToolsOpen(open) {
  const tools = $('#header-tools');
  const toggle = $('#header-menu-toggle');
  tools.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

function renderBoardSummary() {
  const board = boards.find(item => item.id === currentBoardId);
  if (!board) return;
  const name = board.id === 'default' ? t('defaultBoard') : board.name;
  $('#board-heading').textContent = name;
  const locked = !!board.locked;
  $('#text-input').readOnly = false;
  $('#text-input').placeholder = t('placeholder');
  updateComposerState();
  if (locked && selectionMode) {
    selectionMode = false;
    selectedClipIds.clear();
  }
  renderSelectionControls();
  const badges = $('#board-badges');
  badges.innerHTML = '';
  if (locked) {
    const badge = document.createElement('span');
    badge.className = 'board-badge';
    badge.textContent = `🔒 ${t('lockedBadge')}`;
    badges.appendChild(badge);
  }
  const expiry = boardTooltip(board);
  if (expiry) {
    const badge = document.createElement('span');
    badge.className = 'board-badge';
    badge.textContent = expiry;
    badges.appendChild(badge);
  }
}

function updateComposerState() {
  const board = boards.find(item => item.id === currentBoardId);
  const online = navigator.onLine;
  const hasText = !!$('#text-input').value.trim();
  $('#send-btn').disabled = !online || !hasText || textSendInFlightBoards.has(currentBoardId);
  $('#file-btn').disabled = !online || !board;
  const hint = $('#composer-hint');
  hint.textContent = online ? t('hint') : t('draftOffline');
  hint.dataset.mode = online ? 'shortcut' : 'offline';
}

// --- API helpers ---

function normalizeApiErrorMessage(status, statusText, message) {
  let nextMessage = message || '';
  if (status === 413) {
    const maxSize = nextMessage.match(/\(max ([^)]+)\)/i)?.[1];
    nextMessage = maxSize ? t('payloadTooLargeWithLimit', { maxSize }) : t('payloadTooLarge');
  }
  return nextMessage || statusText || `HTTP ${status}`;
}

function apiError(status, statusText, message, code) {
  const error = new Error(normalizeApiErrorMessage(status, statusText, message));
  error.status = status;
  error.code = code || '';
  return error;
}

function isBoardPasswordRequired(error) {
  return error?.code === 'BOARD_PASSWORD_REQUIRED' || error?.status === 403;
}

async function api(method, path, body, signal) {
  const user = currentUser;
  const opts = { method, headers: {}, credentials: 'include', signal };
  if (user?.id) opts.headers['X-Clipboard-User'] = user.id;
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch('/api' + path, opts);
  if (!res.ok) {
    let message = '';
    let code = '';
    const contentType = res.headers.get('content-type') || '';
    try {
      if (contentType.includes('application/json')) {
        const data = await res.json();
        message = data.error || data.message || '';
        code = data.code || '';
      } else {
        message = (await res.text()).trim();
      }
    } catch {
      // Keep the HTTP status fallback when an error response cannot be parsed.
    }
    const error = apiError(res.status, res.statusText, message, code);
    if (res.status === 401 && user === currentUser && !signal?.aborted
      && code !== 'INVALID_BOARD_PASSWORD' && code !== 'INVALID_CREDENTIALS') handleAuthenticationExpired();
    throw error;
  }
  const result = await res.json();
  if (user !== currentUser) throw new DOMException('Session changed', 'AbortError');
  return result;
}

function uploadRequest(task, onProgress) {
  let xhr;
  let idleTimer;
  const user = currentUser;
  const promise = new Promise((resolve, reject) => {
    xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/boards/' + encodeURIComponent(task.boardId) + '/uploads');
    xhr.withCredentials = true;
    if (user?.id) xhr.setRequestHeader('X-Clipboard-User', user.id);
    xhr.setRequestHeader('Content-Type', task.blob.type || 'application/octet-stream');
    xhr.setRequestHeader('X-Clip-Type', task.type);
    if (task.originalName) {
      xhr.setRequestHeader('X-Original-Name', encodeURIComponent(task.originalName));
    }
    // Bound inactivity, not total transfer time. A lost response may follow
    // a successful write, so never replay the POST automatically.
    const watchIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        reject(new Error(t('unconfirmedUpload')));
        xhr.abort();
      }, 120000);
    };
    xhr.upload.onprogress = (event) => {
      watchIdle();
      if (event.lengthComputable && onProgress) onProgress(event.loaded / event.total);
    };
    xhr.upload.onload = () => {
      watchIdle();
      onProgress(1);
    };
    xhr.onload = () => {
      if (user !== currentUser || !uploadTasks.has(task.id)) {
        return reject(Object.assign(new Error('Session changed'), { aborted: true }));
      }
      const contentType = xhr.getResponseHeader('content-type') || '';
      let parsed = null;
      if (contentType.includes('application/json') && xhr.responseText) {
        try {
          parsed = JSON.parse(xhr.responseText);
        } catch {
          // A non-JSON upload error is handled from the raw response below.
        }
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        const media = task.type === 'image' ? parsed?.imageUrl : parsed?.fileUrl;
        const prefix = task.type === 'image' ? '/api/images/' : '/api/files/';
        if (typeof parsed?.id !== 'string' || !parsed.id || parsed.type !== task.type
          || !Number.isFinite(new Date(parsed.createdAt).getTime()) || !Number.isSafeInteger(parsed.createdAt)
          || typeof media !== 'string' || !media.startsWith(prefix) || media.length === prefix.length) {
          return reject(new Error(t('unconfirmedUpload')));
        }
        resolve(parsed);
        return;
      }
      if ([502, 503, 504].includes(xhr.status)) return reject(new Error(t('unconfirmedUpload')));
      const message = parsed?.error || parsed?.message || xhr.responseText.trim();
      if (xhr.status === 401) handleAuthenticationExpired();
      reject(new Error(normalizeApiErrorMessage(xhr.status, xhr.statusText, message)));
    };
    xhr.onerror = () => reject(new Error(t('unconfirmedUpload')));
    xhr.onabort = () => reject(Object.assign(new Error(lang === 'pl' ? 'Anulowano' : 'Cancelled'), { aborted: true }));
    watchIdle();
    xhr.send(task.blob);
  }).finally(() => clearTimeout(idleTimer));
  return { promise, abort: () => xhr?.abort() };
}

function stripTokenFromUrl() {
  const params = new URLSearchParams(location.search);
  if (!params.has('token')) return;
  params.delete('token');
  const query = params.toString();
  history.replaceState(null, '', location.pathname + (query ? `?${query}` : '') + location.hash);
}

// --- Data operations ---

let roomAccessVersion = 0;

function closeClipDialogs(boardId, clipId = null) {
  const matches = context => context?.boardId === boardId && (!clipId || context.clipId === clipId);
  if (matches(shareClipContext)) closeShareModal();
  if (matches(expiryClipContext)) closeClipExpiryModal();
}

function discardBoardClips(boardId) {
  closeClipDialogs(boardId);
  delete unreadCounts[boardId];
  updateTitle();
  if (boardId !== currentBoardId) return;
  loadClipsRequestId++;
  clearTimeout(wsReconcileTimer);
  wsReconcileFocus = null;
  for (const clip of clips) activeDownloadButtons.delete(clip.id);
  clips = [];
  loadedClipsQueryKey = null;
  totalClips = 0;
  nextClipsCursor = null;
  clipsLoadingMore = false;
  setSelectionMode(false);
  resetCleanupPreview();
}

function discardRemovedBoard(boardId) {
  discardBoardClips(boardId);
  if (boardPasswordBoardId === boardId) {
    pendingUnlock = null;
    closeDialog($('#board-password-modal'));
  }
  if (manageBoardId === boardId) closeManageBoardModal();
  if (unlockBoardId === boardId) closeUnlockModal();
  if (draftFor(boardId)) saveDraft(boardId, '');
  for (const task of uploadTasks.values()) {
    if (task.boardId !== boardId) continue;
    task.request?.abort();
    uploadTasks.delete(task.id);
  }
}

function resetBoardList() {
  roomAccessVersion++;
  hiddenClipCount = 0;
  for (const board of boards) {
    if (board.id === 'default') discardBoardClips(board.id);
    else discardRemovedBoard(board.id);
  }
  boards = boards.filter(board => board.id === 'default');
  currentBoardId = 'default';
  renderTabs();
  restoreDraft(currentBoardId);
  renderUploads();
  syncFromServer();
}

function revokeRoomAccess(boardId) {
  roomAccessVersion++;
  if (boardPasswordBoardId === boardId) pendingUnlock = null;
  // Discard private content synchronously, before any network request.
  discardBoardClips(boardId);
  if (currentBoardId !== boardId) return;
  selectBoard('default');
  openBoardPasswordModal(boardId);
}

async function loadBoards() {
  const version = roomAccessVersion;
  const fresh = await api('GET', '/boards');
  if (version !== roomAccessVersion) return false;
  const boardIds = new Set(fresh.map(b => b.id));
  for (const board of boards) {
    if (!boardIds.has(board.id)) discardRemovedBoard(board.id);
  }
  boards = fresh;
  initialBoardsLoaded = true;
  Object.keys(unreadCounts).forEach((id) => {
    if (!boardIds.has(id)) delete unreadCounts[id];
  });
  const target = clipTargetFromHash();
  const targetBoard = target && boards.find(board => board.id === target.boardId);
  if (targetBoard && (!targetBoard.hasPassword || targetBoard.unlocked)) {
    currentBoardId = target.boardId;
  }
  if (boards.length && !boards.some(b => b.id === currentBoardId)) {
    currentBoardId = boardIds.has('default') ? 'default' : boards[0].id;
  }
  const current = boards.find(board => board.id === currentBoardId);
  if (current?.hasPassword && !current.unlocked) {
    revokeRoomAccess(current.id);
    return false; // selectBoard already started the shared board load.
  }
  renderedBoardIds = new Set(boards.map(b => b.id));
  renderTabs();
  renderBoardSummary();
  restoreDraft(currentBoardId);
  renderUploads();
  return true;
}

function clipsQueryKey(boardId = currentBoardId) {
  return `${boardId}\n${searchQuery}\n${clipTypeFilter}`;
}

function clipsRequestPath(boardId, cursor = null) {
  const params = new URLSearchParams({ limit: String(CLIPS_PAGE_SIZE) });
  if (cursor) params.set('cursor', cursor);
  if (searchQuery) params.set('q', searchQuery);
  if (clipTypeFilter !== 'all') params.set('type', clipTypeFilter);
  return '/boards/' + encodeURIComponent(boardId) + '/clips?' + params.toString();
}

function renderPagination() {
  const button = $('#load-more');
  button.textContent = clipsLoadingMore ? t('loading') : t('loadMore');
  button.disabled = clipsLoadingMore;
  button.hidden = !nextClipsCursor && !clipsLoadingMore;
}

async function loadClips(boardId = currentBoardId, { append = false } = {}) {
  const requestId = ++loadClipsRequestId;
  const version = clipStateVersion;
  const cursor = append ? nextClipsCursor : null;
  if (append && !cursor) return 0;
  const queryKey = clipsQueryKey(boardId);
  const canKeepCurrentView = !append && loadedClipsQueryKey === queryKey;
  if (!append && !canKeepCurrentView) {
    selectionMode = false;
    selectedClipIds.clear();
    clips = [];
    loadedClipsQueryKey = null;
    totalClips = 0;
    nextClipsCursor = null;
  }
  const container = $('#clips');
  container.setAttribute('aria-busy', 'true');
  clipsLoadingMore = append;
  renderPagination();
  if (!append && !canKeepCurrentView && boardId === currentBoardId) {
    const loading = document.createElement('li');
    loading.className = 'empty-state';
    loading.textContent = t('loadingClips');
    container.replaceChildren(loading);
  }
  try {
    // A background refresh must not drop a later page while someone is editing it.
    const visibleCount = canKeepCurrentView ? clips.length : 0;
    const existingIds = new Set(append ? clips.map(clip => clip.id) : []);
    const newItems = [];
    let page;
    let next = cursor;
    do {
      page = await api('GET', clipsRequestPath(boardId, next));
      if (requestId !== loadClipsRequestId || boardId !== currentBoardId || queryKey !== clipsQueryKey(boardId)) return 0;
      if (version !== clipStateVersion) return loadClips(boardId, { append: false });
      if (!page || !Array.isArray(page.items)) throw new Error(t('syncError'));
      const previousCount = newItems.length;
      for (const clip of page.items) {
        if (existingIds.has(clip.id)) continue;
        existingIds.add(clip.id);
        newItems.push(clip);
      }
      if (previousCount === newItems.length) break;
      next = page.nextCursor;
    } while (next && newItems.length < visibleCount);
    if (canKeepCurrentView && !page.nextCursor && !searchQuery && clipTypeFilter === 'all') {
      for (const clip of clips) {
        if (!existingIds.has(clip.id)) closeClipDialogs(boardId, clip.id);
      }
    }
    clips = append ? [...clips, ...newItems] : newItems;
    loadedClipsQueryKey = queryKey;
    nextClipsCursor = page.nextCursor || null;
    totalClips = Number.isSafeInteger(page.total) ? page.total : clips.length;
    initialClipsLoaded = true;
    container.setAttribute('aria-busy', 'false');
    renderClips();
    focusClipFromHash();
    if (append && newItems.length) announce(t('loadedMore', { count: newItems.length }));
    return newItems.length;
  } catch (error) {
    if (requestId !== loadClipsRequestId || boardId !== currentBoardId) return 0;
    if (isBoardPasswordRequired(error) && boardId !== 'default') {
      const board = boards.find(item => item.id === boardId);
      if (board) board.unlocked = false;
      revokeRoomAccess(boardId);
      return 0;
    } else if (!append && !canKeepCurrentView
      && requestId === loadClipsRequestId && boardId === currentBoardId) {
      renderClipLoadError(error.message);
    }
    throw error;
  } finally {
    if (requestId === loadClipsRequestId) {
      clipsLoadingMore = false;
      container.setAttribute('aria-busy', 'false');
      renderPagination();
    }
  }
}

function renderClipLoadError(message) {
  const container = $('#clips');
  container.setAttribute('aria-busy', 'false');
  $('#result-count').textContent = '';
  const item = document.createElement('li');
  item.className = 'empty-state error-state';
  const text = document.createElement('p');
  text.textContent = message || t('syncError');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'btn btn-secondary';
  retry.textContent = t('retry');
  retry.addEventListener('click', () => {
    loadClips(currentBoardId, { append: false }).catch(error => showToast(error.message));
  });
  item.append(text, retry);
  container.replaceChildren(item);
  nextClipsCursor = null;
  renderPagination();
}

function renderSyncError(message) {
  const container = $('#clips');
  container.setAttribute('aria-busy', 'false');
  if (initialClipsLoaded) return;
  const item = document.createElement('li');
  item.className = 'empty-state error-state';
  const text = document.createElement('p');
  text.textContent = message || t('syncError');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'btn btn-secondary';
  retry.textContent = t('retry');
  retry.addEventListener('click', syncFromServer);
  item.append(text, retry);
  container.replaceChildren(item);
}

async function syncFromServer() {
  if (!sessionActive) return;
  if (syncPromise) {
    syncQueued = true;
    return syncPromise;
  }

  const user = currentUser;
  setApiState('loading');
  syncPromise = (async () => {
    do {
      syncQueued = false;
      if (await loadBoards()) await loadClips();
      if (!sessionActive || user !== currentUser) return;
      lastSyncAt = Date.now();
    } while (syncQueued && sessionActive);
    setApiState('online');
  })()
    .catch((error) => {
      if (!sessionActive || user !== currentUser) return;
      console.warn('Sync failed:', error);
      setApiState('error', error.message || t('syncError'));
      renderSyncError(error.message);
    })
    .finally(() => {
      if (user === currentUser) syncPromise = null;
    });

  return syncPromise;
}

function syncAfterResume() {
  if (Date.now() - lastSyncAt < 1000) return;
  syncFromServer();
}

function addClipToCurrentQuery(clip) {
  if (!clipMatchesActiveQuery(clip) || clips.some(item => item.id === clip.id)) return false;
  clips.push(clip);
  clips.sort(compareClipOrder);
  totalClips++;
  clipStateVersion++;
  renderClips();
  return true;
}

function scheduleClipsReconcile(delay = 120, focusAfter = null) {
  clearTimeout(wsReconcileTimer);
  if (focusAfter) wsReconcileFocus = focusAfter;
  wsReconcileTimer = setTimeout(() => {
    const restoreFocus = wsReconcileFocus;
    wsReconcileFocus = null;
    if (!navigator.onLine) {
      restoreFocus?.();
      return;
    }
    loadClips(currentBoardId, { append: false })
      .catch(error => {
        console.warn('Clip reconciliation failed:', error);
      })
      .finally(() => restoreFocus?.());
  }, delay);
}

async function sendClip(boardId, type, content, originalName) {
  try {
    const body = { type, content };
    if (originalName) body.originalName = originalName;
    const clip = await api('POST', '/boards/' + encodeURIComponent(boardId) + '/clips', body);
    if (boardId === currentBoardId) addClipToCurrentQuery(clip);
    return clip;
  } catch (e) {
    if (e.name !== 'AbortError') showToast(t('sendError', { message: e.message }));
    throw e;
  }
}

function createUploadElement(task) {
  const el = document.createElement('div');
  el.className = 'clip clip-uploading';
  el.dataset.uploadId = task.id;
  const header = document.createElement('div');
  header.className = 'clip-header';
  const name = document.createElement('span');
  name.textContent = task.originalName || (task.type === 'image' ? t('image') : t('file'));
  header.appendChild(name);
  if (task.status === 'uploading') {
    const spinner = document.createElement('span');
    spinner.className = 'spinner';
    spinner.setAttribute('aria-hidden', 'true');
    header.appendChild(spinner);
  }
  el.appendChild(header);
  const body = document.createElement('div');
  body.className = 'clip-content uploading-label';
  body.textContent = task.status === 'error'
    ? `${t('uploadFailed')}: ${task.error || ''}`
    : task.progress === 100 ? t('confirmingUpload') : `${t('uploading')} ${task.progress}%`;
  el.appendChild(body);
  const progress = document.createElement('div');
  progress.className = 'upload-progress';
  progress.setAttribute('role', 'progressbar');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  progress.setAttribute('aria-valuenow', String(task.progress));
  progress.setAttribute('aria-label', name.textContent);
  const bar = document.createElement('div');
  bar.className = 'upload-progress-bar';
  bar.style.width = task.progress + '%';
  progress.appendChild(bar);
  el.appendChild(progress);
  const actions = document.createElement('div');
  actions.className = 'clip-actions';
  if (task.status === 'error') {
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = t('retry');
    retry.addEventListener('click', () => startUpload(task));
    actions.appendChild(retry);
  }
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = t('cancel');
  cancel.addEventListener('click', () => {
    task.request?.abort();
    uploadTasks.delete(task.id);
    renderUploads();
  });
  actions.appendChild(cancel);
  el.appendChild(actions);
  return el;
}

function renderUploads() {
  const container = $('#uploading');
  if (!container) return;
  container.innerHTML = '';
  for (const task of uploadTasks.values()) {
    if (task.boardId === currentBoardId) container.appendChild(createUploadElement(task));
  }
}

async function startUpload(task) {
  task.status = 'uploading';
  task.error = '';
  task.progress = 0;
  renderUploads();
  const request = uploadRequest(task, (progress) => {
    task.progress = Math.max(0, Math.min(100, Math.floor(progress * 100)));
    if (task.boardId === currentBoardId) renderUploads();
  });
  task.request = request;
  try {
    const clip = await request.promise;
    if (!uploadTasks.has(task.id)) return;
    uploadTasks.delete(task.id);
    if (task.boardId === currentBoardId) addClipToCurrentQuery(clip);
    renderUploads();
  } catch (error) {
    if (!uploadTasks.has(task.id) || error.aborted) return;
    task.status = 'error';
    task.error = error.message;
    renderUploads();
    showToast(t('sendError', { message: error.message }));
  } finally {
    task.request = null;
  }
}

function uploadBlob(blob, type, originalName, boardId = currentBoardId) {
  if (!sessionActive || !blob || !boardId) return;
  if (!navigator.onLine) {
    showToast(t('offline'));
    return;
  }
  const task = {
    id: 'upload-' + Date.now() + Math.random().toString(36).slice(2, 7),
    boardId,
    blob,
    type,
    originalName: originalName || (type === 'image' ? t('pastedImage') : t('file')),
    progress: 0,
    status: 'uploading',
    error: '',
    request: null,
  };
  uploadTasks.set(task.id, task);
  startUpload(task);
}

function animateClipOut(el, callback) {
  el.classList.add('clip-exit');
  el.addEventListener('animationend', callback, { once: true });
}

async function deleteClip(boardId, clipId) {
  try {
    await api('DELETE', '/boards/' + encodeURIComponent(boardId) + '/clips/' + encodeURIComponent(clipId));
    if (boardId !== currentBoardId) return;
    const el = document.querySelector(`.clip[data-id="${clipId}"]`);
    const wasLoaded = clips.some(clip => clip.id === clipId);
    clips = clips.filter(c => c.id !== clipId);
    selectedClipIds.delete(clipId);
    if (wasLoaded) totalClips = Math.max(0, totalClips - 1);
    clipStateVersion++;
    if (el) animateClipOut(el, renderClips);
    else renderClips();
  } catch (e) {
    showToast(t('deleteError'));
  }
}

async function updateClipMetadata(boardId, clipId, body, button) {
  if (button) button.disabled = true;
  try {
    const updated = await api(
      'PUT',
      '/boards/' + encodeURIComponent(boardId) + '/clips/' + encodeURIComponent(clipId),
      body,
    );
    if (boardId === currentBoardId) {
      const index = clips.findIndex(clip => clip.id === clipId);
      if (index !== -1) clips[index] = updated;
      clips.sort(compareClipOrder);
      clipStateVersion++;
      renderClips();
      if (body.pinned !== undefined) {
        const restoreFocus = () => clipActionElement(boardId, clipId, 'pin')?.focus();
        restoreFocus();
        scheduleClipsReconcile(120, restoreFocus);
      }
    }
    return updated;
  } catch (error) {
    showToast(error.message || t('editError'));
    throw error;
  } finally {
    if (button?.isConnected) button.disabled = false;
  }
}

async function createBoard(name, expiresIn, password) {
  const body = { name };
  if (expiresIn) body.expiresIn = Number(expiresIn);
  if (password) body.password = password;
  const board = await api('POST', '/boards', body);
  const index = boards.findIndex(item => item.id === board.id);
  if (index === -1) boards.push(board);
  else boards[index] = { ...boards[index], ...board };
  renderTabs();
  return board;
}

function removeBoard(boardId) {
  if (!boards.some(board => board.id === boardId)) return;
  roomAccessVersion++;
  boards = boards.filter(board => board.id !== boardId);
  discardRemovedBoard(boardId);
  if (currentBoardId === boardId) selectBoard('default');
  else renderTabs();
}

async function deleteBoard(boardId) {
  if (!confirm(t('confirmDelete'))) return false;
  await api('DELETE', '/boards/' + encodeURIComponent(boardId));
  removeBoard(boardId);
  return true;
}

async function reorderBoard(draggedId, targetId) {
  if (currentUser?.role !== 'admin') return;
  const fromIdx = boards.findIndex(b => b.id === draggedId);
  const toIdx = boards.findIndex(b => b.id === targetId);
  if (fromIdx === -1 || toIdx === -1) return;
  const [moved] = boards.splice(fromIdx, 1);
  boards.splice(toIdx, 0, moved);
  renderTabs();
  try {
    await api('PUT', '/boards/reorder', { ids: boards.map(b => b.id) });
  } catch {
    await loadBoards();
  }
}

// --- Link preview ---

function fetchLinkPreview(url) {
  if (linkPreviewCache.has(url)) return linkPreviewCache.get(url);
  const promise = (async () => {
    const res = await fetch('/api/link-preview?url=' + encodeURIComponent(url));
    if (!res.ok) throw new Error(t('previewFailed'));
    const data = await res.json();
    if (!data.title && !data.description) throw new Error(t('previewFailed'));
    return data;
  })();
  linkPreviewCache.set(url, promise);
  promise.catch(() => {
    if (linkPreviewCache.get(url) === promise) linkPreviewCache.delete(url);
  });
  return promise;
}

function isPreviewablePageUrl(url) {
  try {
    const pathname = new URL(url).pathname;
    return !/\.(?:7z|aac|avi|bin|bz2|csv|dmg|docx?|exe|flac|gif|gz|ico|jpe?g|json|m4a|mov|mp3|mp4|ogg|pdf|png|rar|sh|svg|tar|tgz|txt|wav|webm|webp|xlsx?|xml|zip)$/i.test(pathname);
  } catch {
    return false;
  }
}

function renderLinkPreviews(content, text) {
  const urls = [...new Set(highlight.findHttpUrls(text).map(match => match.url))]
    .filter(isPreviewablePageUrl)
    .slice(0, 3);
  urls.forEach(url => {
    const control = document.createElement('div');
    control.className = 'link-preview-request';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'preview-control';
    button.textContent = t('previewLoad');
    button.title = t('previewPrivacy');
    let domainName = '';
    try {
      domainName = new URL(url).hostname;
    } catch {
      // The preview control remains useful without a hostname in its label.
    }
    if (domainName) button.setAttribute('aria-label', `${t('previewLoad')}: ${domainName}. ${t('previewPrivacy')}`);
    control.appendChild(button);
    content.appendChild(control);

    button.addEventListener('click', async () => {
      button.disabled = true;
      button.textContent = t('loading');
      try {
        const preview = await fetchLinkPreview(url);
        if (!control.isConnected) return;
        const card = document.createElement('a');
        card.className = 'link-preview';
        card.href = url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        const info = document.createElement('div');
        info.className = 'link-preview-info';
        const title = document.createElement('div');
        title.className = 'link-preview-title';
        title.textContent = preview.title;
        info.appendChild(title);
        if (preview.description) {
          const desc = document.createElement('div');
          desc.className = 'link-preview-desc';
          desc.textContent = preview.description;
          info.appendChild(desc);
        }
        try {
          const domain = document.createElement('div');
          domain.className = 'link-preview-domain';
          domain.textContent = new URL(url).hostname;
          info.appendChild(domain);
        } catch {
          // Omit the optional domain line if the URL cannot be parsed.
        }
        card.appendChild(info);
        control.replaceWith(card);
      } catch (error) {
        button.disabled = false;
        button.textContent = t('retry');
        showToast(error.message || t('previewFailed'));
      }
    });
  });
}

// --- WebSocket ---

function stopFallback() {
  clearTimeout(fallback?.timer);
  fallback?.controller.abort();
  fallback = null;
}

function stopRealtime() {
  clearTimeout(wsReconnectTimer);
  clearTimeout(handshakeTimer);
  clearTimeout(stableTimer);
  stopFallback();
  retryDelay = 2000;
  const previous = ws;
  ws = null;
  previous?.close();
}

async function pollChanges(state) {
  const timeout = setTimeout(() => state.controller.abort(), 8000);
  try {
    const data = await api('GET', '/sync', undefined, state.controller.signal);
    if (state !== fallback) return;
    if (data.userId !== (currentUser?.id ?? null)) return handleAuthenticationExpired();
    state.error = false;
    if (state.revision !== data.revision || connectionState.api === 'error') {
      await syncFromServer();
      if (connectionState.api === 'online') state.revision = data.revision;
    }
  } catch {
    state.error = true;
  } finally {
    clearTimeout(timeout);
    if (state === fallback) {
      renderConnectionStatus();
      state.controller = new AbortController();
      state.timer = setTimeout(() => pollChanges(state), 4000);
    }
  }
}

function retryRealtime() {
  if (!sessionActive || !navigator.onLine) return;
  if (!fallback) {
    fallback = { controller: new AbortController() };
    pollChanges(fallback);
  }
  clearTimeout(wsReconnectTimer);
  wsReconnectTimer = setTimeout(connectWS, retryDelay);
  retryDelay = Math.min(30000, retryDelay * 2);
}

function connectWS() {
  if (!sessionActive || !navigator.onLine) return;
  if (ws && (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN)) return;
  clearTimeout(wsReconnectTimer);
  setWsState('connecting');
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  try {
    const account = currentUser?.id ? '?userId=' + encodeURIComponent(currentUser.id) : '';
    ws = new WebSocket(proto + '//' + location.host + '/ws' + account);
  } catch {
    retryRealtime();
    return;
  }
  const socket = ws;
  handshakeTimer = setTimeout(() => {
    if (ws !== socket) return;
    ws = null;
    socket.close();
    retryRealtime();
  }, 8000);

  ws.onopen = () => {
    if (ws !== socket) return;
    clearTimeout(handshakeTimer);
    stableTimer = setTimeout(() => { retryDelay = 2000; }, 10000);
    stopFallback();
    setWsState('online');
    syncFromServer();
  };

  ws.onmessage = (e) => {
    if (ws !== socket) return;
    let msg;
    try { msg = JSON.parse(e.data); } catch { return; }
    switch (msg.type) {
      case 'clip-added': {
        if (msg.boardId === currentBoardId) addClipToCurrentQuery(msg.clip);
        if (msg.boardId !== currentBoardId) {
          unreadCounts[msg.boardId] = (unreadCounts[msg.boardId] || 0) + 1;
          renderTabs();
        }
        if (document.hidden) {
          hiddenClipCount++;
        }
        updateTitle();
        const announcedBoard = boards.find(board => board.id === msg.boardId);
        const announcedBoardName = announcedBoard
          ? (announcedBoard.id === 'default' ? t('defaultBoard') : announcedBoard.name)
          : '';
        announce(t('newClipAnnounce', { boardName: announcedBoardName }));
        if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
          const board = boards.find(b => b.id === msg.boardId);
          const boardName = board ? (board.id === 'default' ? t('defaultBoard') : board.name) : '';
          const body = t('notificationNewClip', { boardName });
          const n = new Notification('MyClipboard', { body, tag: 'wklejka-' + msg.boardId });
          n.onclick = () => {
            window.focus();
            selectBoard(msg.boardId);
            n.close();
          };
        }
        break;
      }
      case 'clip-deleted':
        closeClipDialogs(msg.boardId, msg.clipId);
        activeDownloadButtons.delete(msg.clipId);
        if (msg.boardId === currentBoardId) {
          const wasLoaded = clips.some(clip => clip.id === msg.clipId);
          clips = clips.filter(c => c.id !== msg.clipId);
          selectedClipIds.delete(msg.clipId);
          if (wasLoaded) totalClips = Math.max(0, totalClips - 1);
          clipStateVersion++;
          renderClips();
          if (!wasLoaded) scheduleClipsReconcile();
        }
        break;
      case 'clip-updated':
        if (msg.boardId === currentBoardId) {
          const idx = clips.findIndex(c => c.id === msg.clip.id);
          if (idx !== -1) {
            clips[idx] = msg.clip;
          }
          clipStateVersion++;
          clips.sort(compareClipOrder);
          renderClips();
          scheduleClipsReconcile();
        }
        break;
      case 'board-added':
        if (!boards.find(b => b.id === msg.board.id)) {
          boards.push(mergeBoardFromEvent(null, msg.board));
          renderTabs();
        }
        break;
      case 'board-updated': {
        const idx = boards.findIndex(b => b.id === msg.board.id);
        const merged = mergeBoardFromEvent(
          idx !== -1 ? boards[idx] : null,
          msg.board,
          { unlocksRevoked: Boolean(msg.unlocksRevoked) },
        );
        if (idx !== -1) boards[idx] = merged;
        else boards.push(merged);
        renderTabs();
        if (msg.unlocksRevoked) {
          revokeRoomAccess(msg.board.id);
        } else if (msg.board.id === currentBoardId) {
          renderBoardSummary();
          renderClips();
        }
        break;
      }
      case 'board-deleted':
        removeBoard(msg.boardId);
        break;
      case 'board-cleared':
        discardBoardClips(msg.boardId);
        renderTabs();
        break;
      case 'db-reset':
        resetBoardList();
        break;
      case 'boards-reordered':
        boards.sort((a, b) => msg.ids.indexOf(a.id) - msg.ids.indexOf(b.id));
        renderTabs();
        break;
    }
  };

  ws.onclose = () => {
    if (ws !== socket) return;
    ws = null;
    clearTimeout(handshakeTimer);
    clearTimeout(stableTimer);
    setWsState('offline');
    retryRealtime();
  };

  ws.onerror = () => socket.close();
}

// --- Rendering ---

function renderTabs() {
  const nav = $('#tabs');
  nav.innerHTML = '';

  boards.forEach(board => {
    const item = document.createElement('div');
    item.className = 'tab-item';
    item.setAttribute('role', 'presentation');
    const btn = document.createElement('button');
    btn.className = 'tab' + (board.id === currentBoardId ? ' active' : '');
    btn.dataset.boardId = board.id;
    btn.draggable = currentUser?.role === 'admin';
    btn.type = 'button';
    btn.id = `board-tab-${board.id}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(board.id === currentBoardId));
    btn.setAttribute('aria-controls', 'board-panel');
    btn.tabIndex = board.id === currentBoardId ? 0 : -1;
    if (board.id === currentBoardId) $('#board-panel').setAttribute('aria-labelledby', btn.id);

    const label = document.createElement('span');
    label.className = 'tab-label';
    label.textContent = board.id === 'default' ? t('defaultBoard') : board.name;
    btn.appendChild(label);
    if (board.locked || (board.hasPassword && !board.unlocked)) {
      const state = document.createElement('span');
      state.className = 'tab-state';
      state.textContent = '🔒';
      state.setAttribute('aria-label', board.hasPassword && !board.unlocked ? t('boardPassword') : t('lockedBadge'));
      btn.appendChild(state);
    }
    if (board.hasPassword) btn.classList.add('has-password');

    if (unreadCounts[board.id] > 0) {
      const badge = document.createElement('span');
      badge.className = 'tab-badge';
      badge.textContent = unreadCounts[board.id];
      btn.appendChild(badge);
    }

    if (board.expiresAt) {
      const tip = boardTooltip(board);
      if (tip) btn.title = tip;
    }

    // Tab drag & drop for reordering
    btn.addEventListener('dragstart', (e) => {
      if (!btn.draggable) return;
      isDraggingTab = true;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', board.id);
      btn.classList.add('tab-dragging');
    });

    btn.addEventListener('dragend', () => {
      isDraggingTab = false;
      btn.classList.remove('tab-dragging');
      nav.querySelectorAll('.tab-drag-over').forEach(t => t.classList.remove('tab-drag-over'));
    });

    btn.addEventListener('dragover', (e) => {
      if (!isDraggingTab) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      btn.classList.add('tab-drag-over');
    });

    btn.addEventListener('dragleave', () => {
      btn.classList.remove('tab-drag-over');
    });

    btn.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.remove('tab-drag-over');
      const draggedId = e.dataTransfer.getData('text/plain');
      if (!draggedId || draggedId === board.id) return;
      reorderBoard(draggedId, board.id);
    });

    btn.addEventListener('click', () => {
      selectBoard(board.id);
    });

    btn.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const tabs = Array.from(nav.querySelectorAll('[role="tab"]'));
      const index = tabs.indexOf(btn);
      let nextIndex = index;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      tabs[nextIndex]?.focus();
    });

    item.appendChild(btn);
    nav.appendChild(item);
  });

  const activeBoard = boards.find(board => board.id === currentBoardId);
  const manageButton = $('#manage-board-btn');
  manageButton.hidden = !activeBoard
    || activeBoard.id === 'default'
    || (Boolean(currentUser) && currentUser.role !== 'admin');
  if (!manageButton.hidden) {
    const label = t('boardMenu', { name: activeBoard.name });
    manageButton.setAttribute('aria-label', label);
    manageButton.title = label;
  } else {
    manageButton.removeAttribute('aria-label');
    manageButton.removeAttribute('title');
  }

  // Animate newly added tabs
  const newBoardIds = new Set(boards.map(b => b.id));
  boards.forEach(board => {
    if (!renderedBoardIds.has(board.id)) {
      const tab = nav.querySelector(`.tab[data-board-id="${board.id}"]`);
      if (tab) tab.classList.add('tab-enter');
    }
  });
  renderedBoardIds = newBoardIds;
  renderBoardSummary();
}

function expiryLabel(ms) {
  if (ms < 3600000) return t('expiryMinutes', { count: Math.round(ms / 60000) });
  if (ms < 86400000) return t('expiryHours', { count: Math.round(ms / 3600000) });
  return t('expiryDays', { count: Math.round(ms / 86400000) });
}

function boardTooltip(board) {
  if (!board.expiresAt) return '';
  const remaining = board.expiresAt - Date.now();
  if (remaining <= 0) return t('expiresIn', { time: t('justNow') });
  return t('expiresIn', { time: expiryLabel(remaining) });
}

function clipMatchesSearch(clip, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return [clip.content, clip.originalName, clip.mimeType, clip.filename]
    .some(value => typeof value === 'string' && value.toLowerCase().includes(normalized));
}

function clipMatchesActiveQuery(clip) {
  return (clipTypeFilter === 'all' || clip.type === clipTypeFilter)
    && clipMatchesSearch(clip, searchQuery);
}

function compareClipOrder(left, right) {
  const pinnedDifference = Number(Boolean(right.pinned)) - Number(Boolean(left.pinned));
  if (pinnedDifference) return pinnedDifference;
  const timeDifference = Number(right.createdAt || 0) - Number(left.createdAt || 0);
  if (timeDifference) return timeDifference;
  return String(right.id).localeCompare(String(left.id));
}

function visibleClips() {
  return clips;
}

function clipLink(boardId, clipId) {
  const params = new URLSearchParams(location.search);
  const langParam = params.get('lang');
  const query = langParam ? `?lang=${encodeURIComponent(langParam)}` : '';
  return `${location.origin}${location.pathname}${query}#clip=${encodeURIComponent(boardId)}:${encodeURIComponent(clipId)}`;
}

function clipTargetFromHash() {
  const match = location.hash.match(/^#clip=([^:]+):(.+)$/);
  if (!match) return null;
  try {
    return {
      boardId: decodeURIComponent(match[1]),
      clipId: decodeURIComponent(match[2]),
    };
  } catch {
    return null;
  }
}

function focusClipElement(clipId) {
  const el = document.querySelector(`.clip[data-id="${CSS.escape(clipId)}"]`);
  if (!el) return false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
  el.classList.add('clip-focused');
  setTimeout(() => el.classList.remove('clip-focused'), 1600);
  return true;
}

function focusClipFromHash() {
  const target = clipTargetFromHash();
  if (!target) return;
  const hash = location.hash;
  if (hash === focusedClipHash) return;
  if (target.boardId !== currentBoardId) {
    if (boards.some(board => board.id === target.boardId)) {
      selectBoard(target.boardId, { clearHash: false, scrollToTop: false });
    } else if (initialBoardsLoaded) {
      clearUnavailableClipTarget();
    }
    return;
  }
  if (searchQuery || clipTypeFilter !== 'all') {
    searchQuery = '';
    clipTypeFilter = 'all';
    $('#search-input').value = '';
    $('#type-filter').value = 'all';
    loadClips(currentBoardId, { append: false }).catch(error => showToast(error.message));
    return;
  }
  if ($('#clips').getAttribute('aria-busy') === 'true') return;
  requestAnimationFrame(() => {
    if (hash !== location.hash || hash === focusedClipHash || target.boardId !== currentBoardId) return;
    if (focusClipElement(target.clipId)) {
      focusedClipHash = hash;
    } else if (nextClipsCursor && !clipsLoadingMore) {
      loadClips(currentBoardId, { append: true })
        .then(() => focusClipFromHash())
        .catch(error => showToast(error.message));
    } else if (!clipsLoadingMore) {
      clearUnavailableClipTarget();
    }
  });
}

function clearUnavailableClipTarget() {
  if (!clipTargetFromHash()) return;
  focusedClipHash = '';
  history.replaceState(null, '', location.pathname + location.search);
  showToast(t('clipUnavailable'));
}

function appendLazyFilePreview(content, summary, clip, extension, previewUrl) {
  const isPdf = extension === 'pdf';
  const isVideo = ['mp4', 'webm', 'mov', 'ogg'].includes(extension);
  const isAudio = ['mp3', 'wav', 'ogg', 'aac', 'm4a', 'flac'].includes(extension);
  if (!isPdf && !isVideo && !isAudio) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'media-load-button';
  button.textContent = t('loadPreview');
  button.addEventListener('click', () => {
    let media;
    if (isPdf) {
      media = document.createElement('iframe');
      media.className = 'pdf-preview';
      media.title = clip.originalName || t('file');
    } else if (isVideo) {
      media = document.createElement('video');
      media.controls = true;
      media.preload = 'metadata';
      media.className = 'media-preview';
    } else {
      media = document.createElement('audio');
      media.controls = true;
      media.preload = 'metadata';
      media.className = 'audio-preview';
    }
    media.src = previewUrl;
    button.remove();
    content.appendChild(media);
  }, { once: true });
  summary.appendChild(button);
}

function clipExpiryText(clip) {
  if (!clip.expiresAt) return '';
  const remaining = clip.expiresAt - Date.now();
  return t('expiresIn', { time: remaining <= 0 ? t('justNow') : expiryLabel(remaining) });
}

function setSelectionMode(enabled) {
  const locked = !!boards.find(board => board.id === currentBoardId)?.locked;
  selectionMode = Boolean(enabled && !locked);
  if (!selectionMode) selectedClipIds.clear();
  renderClips();
}

function toggleClipSelection(clipId, selected) {
  if (selected) selectedClipIds.add(clipId);
  else selectedClipIds.delete(clipId);
  const element = document.querySelector(`.clip[data-id="${CSS.escape(clipId)}"]`);
  element?.classList.toggle('is-selected', selected);
  renderSelectionControls();
}

function renderSelectionControls() {
  const toolbar = $('#selection-toolbar');
  const toggle = $('#selection-toggle');
  const locked = !!boards.find(board => board.id === currentBoardId)?.locked;
  const loadedIds = new Set(clips.map(clip => clip.id));
  for (const id of selectedClipIds) {
    if (!loadedIds.has(id)) selectedClipIds.delete(id);
  }
  toolbar.hidden = !selectionMode;
  toggle.textContent = selectionMode ? t('finishSelection') : t('select');
  toggle.disabled = locked || totalClips === 0;
  $('#selected-count').textContent = t('selectedCount', { count: selectedClipIds.size });
  $('#bulk-delete').disabled = !selectedClipIds.size;
  const selectAll = $('#select-all-visible');
  const allSelected = clips.length > 0 && clips.every(clip => selectedClipIds.has(clip.id));
  const anySelected = clips.some(clip => selectedClipIds.has(clip.id));
  selectAll.checked = allSelected;
  selectAll.indeterminate = anySelected && !allSelected;
  selectAll.disabled = !clips.length;
}

function createClipElement(clip, boardId = currentBoardId) {
  const el = document.createElement('li');
  el.className = 'clip' + (selectedClipIds.has(clip.id) ? ' is-selected' : '');
  el.dataset.id = clip.id;
  const article = document.createElement('article');
  const board = boards.find(item => item.id === boardId);
  const isLocked = !!board?.locked;
  clipViews.set(el, { boardId, clip, isLocked, selectionMode });

  // Header
  const header = document.createElement('div');
  header.className = 'clip-header';
  const meta = document.createElement('div');
  meta.className = 'clip-meta';
  if (selectionMode) {
    const selectLabel = document.createElement('label');
    selectLabel.className = 'clip-select-label';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'clip-select';
    checkbox.checked = selectedClipIds.has(clip.id);
    checkbox.setAttribute('aria-label', `${t('select')}: ${clip.originalName || clip.type}`);
    checkbox.addEventListener('change', () => toggleClipSelection(clip.id, checkbox.checked));
    selectLabel.appendChild(checkbox);
    meta.appendChild(selectLabel);
  }
  const typeLabel = document.createElement('span');
  const typeLabels = { image: t('image'), file: t('file'), text: t('text') };
  typeLabel.textContent = typeLabels[clip.type] || clip.type;
  meta.appendChild(typeLabel);
  if (clip.pinned) {
    const pinned = document.createElement('span');
    pinned.className = 'clip-badge pinned';
    pinned.textContent = `📌 ${t('pinned')}`;
    meta.appendChild(pinned);
  }
  if (clip.expiresAt) {
    const expiry = document.createElement('span');
    expiry.className = 'clip-badge';
    expiry.dataset.expiryTs = clip.expiresAt;
    expiry.textContent = clipExpiryText(clip);
    meta.appendChild(expiry);
  }
  const time = document.createElement('time');
  const createdAt = new Date(clip.createdAt);
  time.textContent = timeAgo(clip.createdAt);
  time.dataset.ts = clip.createdAt;
  time.dateTime = createdAt.toISOString();
  time.title = clipDateFormatter.format(createdAt);
  article.setAttribute('aria-label', `${typeLabel.textContent}, ${time.textContent}`);

  header.appendChild(meta);
  header.appendChild(time);
  article.appendChild(header);

  // Content
  const content = document.createElement('div');
  content.className = 'clip-content';
  if (clip.type === 'image') {
    const link = document.createElement('a');
    link.className = 'image-link';
    link.href = clip.imageUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', t('openImage'));
    const img = document.createElement('img');
    img.src = clip.imageUrl;
    img.alt = t('pastedImage');
    img.loading = 'lazy';
    img.decoding = 'async';
    link.appendChild(img);
    content.appendChild(link);
  } else if (clip.type === 'file') {
    const previewUrl = clip.previewUrl || `${clip.fileUrl}/preview`;
    const summary = document.createElement('div');
    summary.className = 'file-summary';
    const fileInfo = document.createElement('div');
    fileInfo.className = 'file-info';
    const icon = document.createElement('span');
    icon.className = 'file-icon';
    icon.textContent = fileIcon(clip.originalName);
    fileInfo.appendChild(icon);
    const nameSpan = document.createElement('span');
    nameSpan.className = 'file-name';
    nameSpan.textContent = clip.originalName || t('file');
    const sizeSpan = document.createElement('span');
    sizeSpan.className = 'file-size';
    sizeSpan.textContent = formatSize(clip.size);
    fileInfo.appendChild(nameSpan);
    fileInfo.appendChild(sizeSpan);
    summary.appendChild(fileInfo);
    content.appendChild(summary);
    const ext = (clip.originalName || '').toLowerCase().split('.').pop();
    appendLazyFilePreview(content, summary, clip, ext, previewUrl);
  } else {
    const pre = document.createElement('pre');
    const highlighted = highlight.highlightedTextWithLinks(clip.content);
    pre.innerHTML = highlighted.html;
    if (highlighted.asCode) pre.classList.add('syntax-highlight');
    content.appendChild(pre);
    requestAnimationFrame(() => {
      if (pre.scrollHeight > 400) {
        pre.classList.add('collapsible', 'collapsed');
        const fullHeight = pre.scrollHeight;
        const btn = document.createElement('button');
        btn.className = 'expand-btn';
        btn.textContent = t('showMore');
        btn.addEventListener('click', () => {
          const isCollapsed = pre.classList.contains('collapsed');
          if (isCollapsed) {
            pre.style.maxHeight = fullHeight + 'px';
            pre.classList.remove('collapsed');
            pre.classList.add('expanded');
          } else {
            pre.style.maxHeight = '400px';
            pre.classList.add('collapsed');
            pre.classList.remove('expanded');
          }
          btn.textContent = isCollapsed ? t('showLess') : t('showMore');
        });
        content.appendChild(btn);
      }
    });
    // Link previews
    renderLinkPreviews(content, clip.content);
  }
  article.appendChild(content);

  // Actions
  const actions = document.createElement('div');
  actions.className = 'clip-actions';

  if (clip.type !== 'file') {
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.textContent = t('copy');
    copyBtn.addEventListener('click', () => copyClip(clip, copyBtn));
    actions.appendChild(copyBtn);
  }

  if (clip.type === 'text' && !isLocked) {
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = t('edit');
    editBtn.addEventListener('click', () => startEditClip(boardId, clip, el));
    actions.appendChild(editBtn);
  }

  if (clip.type === 'image' || clip.type === 'file') {
    // Keep an in-flight download or prepared iOS retry alive across list rerenders.
    actions.appendChild(activeDownloadButtons.get(clip.id) || createDownloadButton(clip));
  }

  const shareBtn = document.createElement('button');
  shareBtn.type = 'button';
  shareBtn.textContent = t('share');
  shareBtn.dataset.action = 'share';
  shareBtn.addEventListener('click', () => openShareModal(boardId, clip, shareBtn));
  actions.appendChild(shareBtn);

  if (!isLocked) {
    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.textContent = clip.pinned ? t('unpin') : t('pin');
    pinBtn.dataset.action = 'pin';
    pinBtn.addEventListener('click', async () => {
      try {
        await updateClipMetadata(boardId, clip.id, { pinned: !clip.pinned }, pinBtn);
      } catch {
        // updateClipMetadata already reports the error and leaves the action usable.
      }
    });
    actions.appendChild(pinBtn);

    const expiryBtn = document.createElement('button');
    expiryBtn.type = 'button';
    expiryBtn.textContent = t('expiryAction');
    expiryBtn.dataset.action = 'expiry';
    expiryBtn.addEventListener('click', () => openClipExpiryModal(boardId, clip, expiryBtn));
    actions.appendChild(expiryBtn);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-delete';
    delBtn.textContent = t('delete');
    let deleteConfirmTimeout;
    delBtn.addEventListener('click', () => {
      if (delBtn.dataset.confirm) {
        clearTimeout(deleteConfirmTimeout);
        deleteClip(boardId, clip.id);
        return;
      }
      delBtn.dataset.confirm = '1';
      delBtn.textContent = t('sure');
      delBtn.classList.add('btn-confirm-active');
      deleteConfirmTimeout = setTimeout(() => {
        delete delBtn.dataset.confirm;
        delBtn.textContent = t('delete');
        delBtn.classList.remove('btn-confirm-active');
      }, 3000);
    });
    actions.appendChild(delBtn);
  }

  article.appendChild(actions);
  el.appendChild(article);
  return el;
}

function canReuseClipRow(row, clip, locked) {
  const view = clipViews.get(row);
  if (!view || view.boardId !== currentBoardId || view.isLocked !== locked) return false;
  if (row.classList.contains('editing')) return true;
  if (view.selectionMode !== selectionMode || row.classList.contains('is-selected') !== selectedClipIds.has(clip.id)) {
    return false;
  }
  return view.clip === clip || (Object.keys(view.clip).length === Object.keys(clip).length
    && Object.keys(clip).every(key => view.clip[key] === clip[key]));
}

function renderClips() {
  const container = $('#clips');
  const nextClips = visibleClips();
  container.setAttribute('aria-busy', 'false');
  $('#result-count').textContent = t('results', { visible: nextClips.length, total: totalClips });
  renderSelectionControls();
  renderPagination();

  if (!clips.length) {
    const item = document.createElement('li');
    item.className = 'empty-state';
    item.textContent = searchQuery || clipTypeFilter !== 'all' ? t('noSearchResults') : t('empty');
    container.replaceChildren(item);
    return;
  }

  // Leave unchanged rows mounted so a live update keeps the caret and media playback.
  const locked = !!boards.find(board => board.id === currentBoardId)?.locked;
  const oldRows = new Map(Array.from(container.children, row => [row.dataset.id, row]));
  const rows = nextClips.map(clip => {
    const row = oldRows.get(clip.id);
    if (!canReuseClipRow(row, clip, locked)) return createClipElement(clip, currentBoardId);
    oldRows.delete(clip.id);
    return row;
  });
  for (const row of oldRows.values()) row.remove();
  let next = container.firstElementChild;
  for (const row of rows) {
    if (next === row) next = next.nextElementSibling;
    else container.insertBefore(row, next);
  }
}

function startEditClip(boardId, clip, el) {
  if (el.classList.contains('editing')) return;
  const content = el.querySelector('.clip-content');
  if (!content) return;
  content.innerHTML = '';
  el.classList.add('editing');

  const editor = document.createElement('textarea');
  editor.className = 'clip-editor';
  editor.value = clip.content;
  content.appendChild(editor);

  const editActions = document.createElement('div');
  editActions.className = 'clip-edit-actions';
  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'btn btn-secondary';
  cancelBtn.textContent = t('cancel');
  const saveBtn = document.createElement('button');
  saveBtn.className = 'btn btn-primary';
  saveBtn.textContent = t('save');
  editActions.appendChild(cancelBtn);
  editActions.appendChild(saveBtn);
  content.appendChild(editActions);

  const finish = () => {
    el.classList.remove('editing');
    clipViews.delete(el);
    renderClips();
    focusClipElement(clip.id);
  };

  cancelBtn.addEventListener('click', finish);
  saveBtn.addEventListener('click', async () => {
    const nextContent = editor.value;
    if (!nextContent.trim()) return;
    saveBtn.disabled = true;
    try {
      const updated = await api(
        'PUT',
        '/boards/' + encodeURIComponent(boardId) + '/clips/' + encodeURIComponent(clip.id),
        { content: nextContent },
      );
      const idx = clips.findIndex(c => c.id === updated.id);
      if (idx !== -1) clips[idx] = updated;
      clipStateVersion++;
      finish();
      if (searchQuery) scheduleClipsReconcile();
    } catch {
      saveBtn.disabled = false;
      showToast(t('editError'));
    }
  });
  editor.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') finish();
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      saveBtn.click();
    }
  });
  requestAnimationFrame(() => {
    editor.focus();
    editor.selectionStart = editor.selectionEnd = editor.value.length;
  });
}

// --- Clip actions ---

async function copyText(text) {
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the selection-based copy method.
    }
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.position = 'fixed';
  field.style.inset = '0 auto auto -9999px';
  document.body.appendChild(field);
  field.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    // The manual prompt below is the final copy fallback.
  }
  field.remove();
  if (copied) return;
  window.prompt(t('copyFallback'), text);
}

function clipSharePayload(clip, url) {
  return {
    title: t('shareTitle'),
    text: clip.type === 'text' ? clip.content.slice(0, 180) : (clip.originalName || t(clip.type)),
    url,
  };
}

async function copyClip(clip, btn) {
  try {
    if (clip.type === 'text') {
      await copyText(clip.content);
    } else {
      if (!window.isSecureContext || !navigator.clipboard?.write || !window.ClipboardItem) {
        throw new Error(t('copyFailed'));
      }
      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': fetch(clip.imageUrl)
            .then(r => r.blob())
            .then(blob => {
              if (blob.type === 'image/png') return blob;
              return createImageBitmap(blob).then(bmp => {
                const c = document.createElement('canvas');
                c.width = bmp.width;
                c.height = bmp.height;
                c.getContext('2d').drawImage(bmp, 0, 0);
                return new Promise(r => c.toBlob(r, 'image/png'));
              });
            })
        })
      ]);
    }
    if (btn) {
      clearTimeout(btn._copyTimeout);
      btn.textContent = '\u2713';
      btn.classList.add('copy-success');
      btn._copyTimeout = setTimeout(() => {
        btn.textContent = t('copy');
        btn.classList.remove('copy-success');
      }, 1500);
    }
  } catch {
    if (clip.type === 'image') {
      window.open(clip.imageUrl, '_blank');
    }
    showToast(t('copyFailed'));
  }
}

function isStandaloneIOS() {
  if (navigator.standalone) return true;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return ios && window.matchMedia('(display-mode: standalone)').matches;
}

function createDownloadButton(clip) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = t('download');
  const url = clip.fileUrl || clip.imageUrl;
  const name = clip.originalName || clip.filename || 'file';
  if (!isStandaloneIOS()) {
    button.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
    });
    return button;
  }

  // Home Screen apps on iOS may preview a download link inside the app.
  let preparedFile;
  let releaseTimer;
  button.addEventListener('click', async () => {
    if (!navigator.share || !navigator.canShare) {
      showToast(t('saveInSafari'));
      return;
    }

    activeDownloadButtons.set(clip.id, button);
    clearTimeout(releaseTimer);
    const retry = Boolean(preparedFile);
    let file = preparedFile;
    preparedFile = null;
    button.disabled = true;
    try {
      if (!file) {
        button.textContent = t('downloading');
        const response = await fetch(url);
        if (!response.ok) throw new Error(response.statusText);
        const blob = await response.blob();
        file = new File([blob], name, { type: blob.type || clip.mimeType });
      }

      const data = { files: [file] };
      if (!navigator.canShare(data)) {
        showToast(t('saveInSafari'));
        return;
      }
      await navigator.share(data);
    } catch (error) {
      if (error.name === 'AbortError') return;
      if (file && !retry && error.name === 'NotAllowedError') {
        // A slow fetch can outlive WebKit's user activation. Retry on a fresh tap.
        preparedFile = file;
        releaseTimer = setTimeout(() => {
          preparedFile = null;
          activeDownloadButtons.delete(clip.id);
          button.textContent = t('download');
        }, 60000);
      } else {
        showToast(t(file ? 'saveInSafari' : 'downloadFailed'));
      }
    } finally {
      if (!preparedFile) activeDownloadButtons.delete(clip.id);
      button.disabled = false;
      button.textContent = t(preparedFile ? 'saveToFiles' : 'download');
    }
  });
  return button;
}

// --- Event handlers ---

// Global paste: capture images anywhere
document.addEventListener('paste', (e) => {
  const items = Array.from(e.clipboardData.items);
  const imageItem = items.find(i => i.type.startsWith('image/'));

  if (imageItem) {
    e.preventDefault();
    const blob = imageItem.getAsFile();
    uploadBlob(blob, 'image', undefined, currentBoardId);
  }
  // Text paste in textarea: default behavior handles it
});

// Drag & drop
let dragCounter = 0;

function isFileDrag(e) {
  const types = e.dataTransfer?.types;
  return !!types && Array.from(types).includes('Files');
}

document.addEventListener('dragenter', (e) => {
  if (isDraggingTab || !isFileDrag(e)) return;
  e.preventDefault();
  dragCounter++;
  $('#drop-overlay').classList.add('visible');
  $('#drop-overlay').setAttribute('aria-hidden', 'false');
});

document.addEventListener('dragleave', (e) => {
  if (isDraggingTab || !isFileDrag(e)) return;
  e.preventDefault();
  dragCounter--;
  if (dragCounter <= 0) {
    dragCounter = 0;
    $('#drop-overlay').classList.remove('visible');
    $('#drop-overlay').setAttribute('aria-hidden', 'true');
  }
});

document.addEventListener('dragover', (e) => {
  if (isDraggingTab || !isFileDrag(e)) return;
  e.preventDefault();
});

document.addEventListener('drop', (e) => {
  if (isDraggingTab || !isFileDrag(e)) return;
  e.preventDefault();
  dragCounter = 0;
  $('#drop-overlay').classList.remove('visible');
  $('#drop-overlay').setAttribute('aria-hidden', 'true');

  const boardId = currentBoardId;
  const files = Array.from(e.dataTransfer.files);
  files.forEach(file => {
    if (file.type.startsWith('image/')) {
      uploadBlob(file, 'image', file.name, boardId);
    } else {
      uploadBlob(file, 'file', file.name, boardId);
    }
  });
});

// Send text
async function sendText() {
  const textarea = $('#text-input');
  const boardId = currentBoardId;
  const user = currentUser;
  if (!sessionActive || !navigator.onLine
    || textSendInFlightBoards.has(boardId)) return;
  const text = textarea.value;
  if (!text.trim()) return;
  saveDraft(boardId, text);
  textSendInFlightBoards.add(boardId);
  updateComposerState();
  try {
    await sendClip(boardId, 'text', text);
    if (draftFor(boardId) === text) saveDraft(boardId, '');
    if (currentBoardId === boardId && textarea.value === text) {
      textarea.value = '';
      textarea.style.height = 'auto';
    }
  } catch {
    // Keep the exact draft for retry, including leading and trailing whitespace.
  } finally {
    if (user === currentUser) {
      textSendInFlightBoards.delete(boardId);
      updateComposerState();
    }
  }
}

$('#text-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    sendText();
  }
});

$('#send-btn').addEventListener('click', sendText);

function scheduleFilterReload(delay = 300) {
  clearTimeout(searchDebounceTimer);
  loadClipsRequestId++;
  nextClipsCursor = null;
  clipsLoadingMore = false;
  selectionMode = false;
  selectedClipIds.clear();
  $('#clips').setAttribute('aria-busy', 'true');
  $('#result-count').textContent = t('loading');
  renderSelectionControls();
  renderPagination();
  searchDebounceTimer = setTimeout(() => {
    loadClips(currentBoardId, { append: false }).catch(error => {
      showToast(error.message || t('syncError'));
    });
  }, delay);
}

$('#search-input').addEventListener('input', (event) => {
  searchQuery = event.target.value.trim();
  scheduleFilterReload();
});

$('#type-filter').addEventListener('change', (event) => {
  clipTypeFilter = event.target.value;
  scheduleFilterReload(0);
});

$('#load-more').addEventListener('click', async () => {
  const button = $('#load-more');
  try {
    await loadClips(currentBoardId, { append: true });
  } catch (error) {
    showToast(error.message || t('syncError'));
    if (button.isConnected) button.focus();
  }
});

$('#selection-toggle').addEventListener('click', () => setSelectionMode(!selectionMode));

$('#select-all-visible').addEventListener('change', (event) => {
  for (const clip of clips) {
    if (event.target.checked) selectedClipIds.add(clip.id);
    else selectedClipIds.delete(clip.id);
  }
  renderClips();
});

$('#bulk-delete').addEventListener('click', async () => {
  const ids = Array.from(selectedClipIds);
  if (!ids.length || !confirm(t('bulkConfirm', { count: ids.length }))) return;
  const boardId = currentBoardId;
  const button = $('#bulk-delete');
  button.disabled = true;
  let deleted = 0;
  try {
    try {
      const status = await api('GET', '/status');
      if (Number.isSafeInteger(status.limits?.maxBulkDelete) && status.limits.maxBulkDelete > 0) {
        bulkDeleteLimit = status.limits.maxBulkDelete;
      }
    } catch {
      // The conservative default still matches the server default.
    }
    for (let offset = 0; offset < ids.length; offset += bulkDeleteLimit) {
      const batch = ids.slice(offset, offset + bulkDeleteLimit);
      const result = await api(
        'POST',
        '/boards/' + encodeURIComponent(boardId) + '/clips/bulk-delete',
        { ids: batch },
      );
      deleted += Number(result.deleted) || 0;
    }
    if (boardId === currentBoardId) {
      selectionMode = false;
      selectedClipIds.clear();
      await loadClips(boardId, { append: false });
      showToast(t('bulkDeleted', { count: deleted }));
      $('#selection-toggle').focus();
    }
  } catch (error) {
    if (boardId === currentBoardId) {
      selectionMode = false;
      selectedClipIds.clear();
      await loadClips(boardId, { append: false }).catch(() => {});
    }
    const prefix = deleted ? `${t('bulkDeleted', { count: deleted })}. ` : '';
    showToast(prefix + (error.message || t('bulkError')));
  }
});

// File picker
$('#file-btn').addEventListener('click', () => {
  filePickerBoardId = currentBoardId;
  $('#file-input').click();
});
$('#file-input').addEventListener('change', (e) => {
  const boardId = filePickerBoardId || currentBoardId;
  const files = Array.from(e.target.files);
  files.forEach(file => {
    if (file.type.startsWith('image/')) {
      uploadBlob(file, 'image', file.name, boardId);
    } else {
      uploadBlob(file, 'file', file.name, boardId);
    }
  });
  filePickerBoardId = null;
  e.target.value = '';
});

// Auto-resize textarea
$('#text-input').addEventListener('input', function () {
  saveDraft(currentBoardId, this.value);
  this.style.height = 'auto';
  this.style.height = Math.min(this.scrollHeight, 300) + 'px';
  updateComposerState();
});

// --- Utilities ---

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function fileIcon(name) {
  const ext = (name || '').toLowerCase().split('.').pop();
  const icons = {
    pdf: '\uD83D\uDCC4', doc: '\uD83D\uDCC4', docx: '\uD83D\uDCC4', odt: '\uD83D\uDCC4',
    xls: '\uD83D\uDCCA', xlsx: '\uD83D\uDCCA', csv: '\uD83D\uDCCA',
    zip: '\uD83D\uDCE6', rar: '\uD83D\uDCE6', '7z': '\uD83D\uDCE6', tar: '\uD83D\uDCE6', gz: '\uD83D\uDCE6',
    mp3: '\uD83C\uDFB5', wav: '\uD83C\uDFB5', ogg: '\uD83C\uDFB5', flac: '\uD83C\uDFB5', aac: '\uD83C\uDFB5', m4a: '\uD83C\uDFB5',
    mp4: '\uD83C\uDFAC', webm: '\uD83C\uDFAC', mov: '\uD83C\uDFAC', avi: '\uD83C\uDFAC',
    png: '\uD83D\uDDBC\uFE0F', jpg: '\uD83D\uDDBC\uFE0F', jpeg: '\uD83D\uDDBC\uFE0F', gif: '\uD83D\uDDBC\uFE0F', svg: '\uD83D\uDDBC\uFE0F', webp: '\uD83D\uDDBC\uFE0F',
    txt: '\uD83D\uDCC3', md: '\uD83D\uDCC3', log: '\uD83D\uDCC3',
    js: '\uD83D\uDCBB', ts: '\uD83D\uDCBB', py: '\uD83D\uDCBB', rb: '\uD83D\uDCBB', go: '\uD83D\uDCBB', rs: '\uD83D\uDCBB', java: '\uD83D\uDCBB', c: '\uD83D\uDCBB', cpp: '\uD83D\uDCBB', h: '\uD83D\uDCBB',
    json: '\uD83D\uDCBB', xml: '\uD83D\uDCBB', yaml: '\uD83D\uDCBB', yml: '\uD83D\uDCBB', toml: '\uD83D\uDCBB',
  };
  return icons[ext] || '\uD83D\uDCC1';
}

function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function timeAgo(ts) {
  const sec = Math.floor((Date.now() - ts) / 1000);
  if (sec < 60) return t('justNow');
  const min = Math.floor(sec / 60);
  if (min < 60) return t('minutesAgo', { count: min });
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return t('hoursAgo', { count: hrs });
  const days = Math.floor(hrs / 24);
  return t('daysAgo', { count: days });
}

function updateTitle() {
  const boardUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);
  const total = Math.max(boardUnread, hiddenClipCount);
  document.title = total > 0 ? `(${total}) MyClipboard` : 'MyClipboard';
}

function showToast(msg) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  ($('#toast-region') || document.body).appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// --- New board modal ---

function dialogFocusTarget(dialog) {
  const opener = dialogOpeners.get(dialog);
  if (isAvailableFocusTarget(opener)) return opener;
  const fallback = dialogFocusFallbacks.get(dialog);
  const fallbackTarget = typeof fallback === 'function' ? fallback() : fallback;
  if (isAvailableFocusTarget(fallbackTarget)) return fallbackTarget;
  return document.querySelector('[role="tab"][aria-selected="true"], #selection-toggle, #add-board-btn');
}

function isAvailableFocusTarget(target) {
  if (!(target instanceof HTMLElement) || !target.isConnected || target.hidden) return false;
  if (target.matches(':disabled') || target.closest('[hidden]')) return false;
  if (typeof target.checkVisibility === 'function' && !target.checkVisibility()) return false;
  const closedDetails = target.closest('details:not([open])');
  return !closedDetails || target.matches('summary');
}

function restoreDialogFocus(dialog) {
  const restore = () => dialogFocusTarget(dialog)?.focus();
  restore();
  requestAnimationFrame(() => {
    restore();
    dialogOpeners.delete(dialog);
    dialogFocusFallbacks.delete(dialog);
  });
}

function openDialog(dialog, initialFocus, opener = document.activeElement, fallbackFocus = null) {
  dialogOpeners.set(dialog, opener instanceof HTMLElement ? opener : null);
  if (fallbackFocus) dialogFocusFallbacks.set(dialog, fallbackFocus);
  else dialogFocusFallbacks.delete(dialog);
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  requestAnimationFrame(() => initialFocus?.focus());
}

function closeDialog(dialog) {
  if (dialog.open && typeof dialog.close === 'function') dialog.close();
  else {
    dialog.removeAttribute('open');
    dialog.dispatchEvent(new Event('close'));
  }
}

function prepareDialog(dialog) {
  dialog.addEventListener('close', () => {
    if (dialog.id === 'board-password-modal' && clipTargetFromHash()?.boardId === currentBoardId) return;
    restoreDialogFocus(dialog);
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right
      && event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (!inside) closeDialog(dialog);
  });
}

function openNewBoardModal(event) {
  if (currentUser && currentUser.role !== 'admin') {
    showToast('Only an admin can create private rooms');
    return;
  }
  $('#modal-name').value = '';
  $('#modal-expires').value = '';
  if ($('#modal-password')) $('#modal-password').value = '';
  updateNewBoardCreateState();
  openDialog($('#new-board-modal'), $('#modal-name'), event?.currentTarget);
}

function closeNewBoardModal() {
  closeDialog($('#new-board-modal'));
}

$('#modal-cancel').addEventListener('click', closeNewBoardModal);

function updateNewBoardCreateState() {
  const nameOk = Boolean($('#modal-name').value.trim());
  const passwordOk = Boolean($('#modal-password')?.value) || currentUser?.role !== 'admin';
  $('#modal-create').disabled = !nameOk || (currentUser?.role === 'admin' && !passwordOk);
}

$('#modal-name').addEventListener('input', updateNewBoardCreateState);
$('#modal-password')?.addEventListener('input', updateNewBoardCreateState);

$('#modal-create').addEventListener('click', async () => {
  const name = $('#modal-name').value.trim();
  if (!name) return;
  const expiresIn = $('#modal-expires').value;
  const password = $('#modal-password')?.value || '';
  const button = $('#modal-create');
  button.disabled = true;
  try {
    const board = await createBoard(name, expiresIn || null, password);
    selectBoard(board.id);
    const activeTab = document.querySelector(`.tab[data-board-id="${CSS.escape(board.id)}"]`);
    requestAnimationFrame(() => activeTab?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    dialogOpeners.set($('#new-board-modal'), $('#text-input'));
    closeNewBoardModal();
  } catch (error) {
    showToast(error.message);
  } finally {
    updateNewBoardCreateState();
  }
});

$('#modal-name').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('#modal-create').click();
  }
});

// --- Unlock modal ---

let unlockBoardId = null;

function openUnlockModal(board, opener) {
  unlockBoardId = board.id;
  $('#unlock-title').textContent = t('unlockTitle');
  $('#unlock-prompt').textContent = t('unlockPrompt', { name: board.name });
  $('#unlock-input').value = '';
  $('#unlock-input').dataset.expected = board.name;
  $('#unlock-confirm').disabled = true;
  $('#unlock-confirm').textContent = t('unlock');
  $('#unlock-cancel').textContent = t('cancel');
  openDialog($('#unlock-modal'), $('#unlock-input'), opener);
}

function closeUnlockModal() {
  closeDialog($('#unlock-modal'));
}

$('#unlock-cancel').addEventListener('click', closeUnlockModal);

$('#unlock-input').addEventListener('input', () => {
  $('#unlock-confirm').disabled = $('#unlock-input').value !== $('#unlock-input').dataset.expected;
});

$('#unlock-confirm').addEventListener('click', async () => {
  if (!unlockBoardId || $('#unlock-confirm').disabled) return;
  const boardId = unlockBoardId;
  const button = $('#unlock-confirm');
  button.disabled = true;
  try {
    const updated = await api('PUT', '/boards/' + encodeURIComponent(boardId), { locked: false });
    const index = boards.findIndex(board => board.id === boardId);
    if (index !== -1) boards[index] = updated;
    renderTabs();
    renderClips();
    closeUnlockModal();
  } catch (error) {
    showToast(error.message || t('boardUpdateError'));
    button.disabled = false;
  }
});

$('#unlock-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !$('#unlock-confirm').disabled) {
    e.preventDefault();
    $('#unlock-confirm').click();
  }
});

$('#unlock-modal').addEventListener('close', () => { unlockBoardId = null; });

// --- Board management modal ---

function configureManageBoardModal(board) {
  const index = boards.findIndex(item => item.id === board.id);
  $('#manage-title').textContent = t('manageBoard', { name: board.name });
  $('#manage-name').value = board.name;
  $('#manage-name').disabled = !!board.locked;
  $('#manage-save').disabled = !!board.locked;
  $('#manage-lock').textContent = board.locked ? t('unlock') : t('lock');
  $('#manage-lock').disabled = false;
  $('#manage-delete').disabled = !!board.locked;
  $('#manage-left').disabled = index <= 1;
  $('#manage-right').disabled = index === -1 || index >= boards.length - 1;
  const passwordField = $('#manage-password');
  if (passwordField) {
    passwordField.value = '';
    passwordField.disabled = !!board.locked;
  }
  const passwordSave = $('#manage-password-save');
  if (passwordSave) passwordSave.disabled = !!board.locked;
}

function openManageBoardModal(board, opener) {
  manageBoardId = board.id;
  configureManageBoardModal(board);
  openDialog($('#manage-board-modal'), board.locked ? $('#manage-lock') : $('#manage-name'), opener);
  if (!board.locked) requestAnimationFrame(() => $('#manage-name').select());
}

function closeManageBoardModal() {
  closeDialog($('#manage-board-modal'));
}

function managedBoard() {
  return boards.find(board => board.id === manageBoardId);
}

$('#manage-close').addEventListener('click', closeManageBoardModal);
$('#manage-board-modal').addEventListener('close', () => { manageBoardId = null; });

$('#manage-save').addEventListener('click', async () => {
  const board = managedBoard();
  const name = $('#manage-name').value.trim();
  if (!board || board.locked || !name) return;
  const button = $('#manage-save');
  button.disabled = true;
  try {
    const updated = await api('PUT', '/boards/' + encodeURIComponent(board.id), { name });
    const index = boards.findIndex(item => item.id === board.id);
    if (index !== -1) boards[index] = updated;
    renderTabs();
    configureManageBoardModal(updated);
  } catch (error) {
    showToast(error.message || t('boardUpdateError'));
  } finally {
    button.disabled = !!managedBoard()?.locked;
  }
});

$('#manage-name').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    $('#manage-save').click();
  }
});

$('#manage-lock').addEventListener('click', async () => {
  const board = managedBoard();
  if (!board) return;
  if (board.locked) {
    const opener = dialogOpeners.get($('#manage-board-modal'));
    closeManageBoardModal();
    openUnlockModal(board, opener);
    return;
  }
  const button = $('#manage-lock');
  button.disabled = true;
  try {
    const updated = await api('PUT', '/boards/' + encodeURIComponent(board.id), { locked: true });
    const index = boards.findIndex(item => item.id === board.id);
    if (index !== -1) boards[index] = updated;
    renderTabs();
    renderClips();
    configureManageBoardModal(updated);
  } catch (error) {
    showToast(error.message || t('boardUpdateError'));
    button.disabled = false;
  }
});

async function moveManagedBoard(direction) {
  const board = managedBoard();
  if (!board) return;
  const index = boards.findIndex(item => item.id === board.id);
  const target = boards[index + direction];
  if (!target || target.id === 'default') return;
  await reorderBoard(board.id, target.id);
  const updated = managedBoard();
  if (updated) configureManageBoardModal(updated);
}

$('#manage-password-save')?.addEventListener('click', async () => {
  const board = managedBoard();
  const password = $('#manage-password')?.value || '';
  if (!board || board.locked) return;
  if (password.length < 4) {
    showToast(t('roomPasswordTooShort'));
    return;
  }
  const button = $('#manage-password-save');
  button.disabled = true;
  try {
    const updated = await api('PUT', '/boards/' + encodeURIComponent(board.id), { password });
    const index = boards.findIndex(item => item.id === board.id);
    if (index !== -1) boards[index] = updated;
    renderTabs();
    configureManageBoardModal(updated);
    showToast(t('roomPasswordSaved'));
  } catch (error) {
    showToast(error.message || t('boardUpdateError'));
  } finally {
    if (button.isConnected) button.disabled = !!managedBoard()?.locked;
  }
});

$('#manage-left').addEventListener('click', () => moveManagedBoard(-1));
$('#manage-right').addEventListener('click', () => moveManagedBoard(1));

$('#manage-delete').addEventListener('click', async () => {
  const board = managedBoard();
  if (!board || board.locked) return;
  try {
    const deleted = await deleteBoard(board.id);
    if (deleted) closeManageBoardModal();
  } catch (error) {
    showToast(error.message || t('boardDeleteError'));
  }
});

// --- Clip expiry modal ---

function clipActionElement(boardId, clipId, action) {
  if (boardId !== currentBoardId) return null;
  const card = document.querySelector(`.clip[data-id="${CSS.escape(clipId)}"]`);
  const requested = card?.querySelector(`[data-action="${action}"]`) || null;
  if (isAvailableFocusTarget(requested)) return requested;
  return card?.querySelector('.clip-actions button') || null;
}

function openClipExpiryModal(boardId, clip, opener) {
  expiryClipContext = { boardId, clipId: clip.id };
  $('#clip-expiry-current').textContent = clip.expiresAt ? clipExpiryText(clip) : t('expiryCurrentNever');
  $('#clip-expiry-value').value = 'unchanged';
  $('#clip-expiry-save').disabled = true;
  openDialog(
    $('#clip-expiry-modal'),
    $('#clip-expiry-value'),
    opener,
    () => clipActionElement(boardId, clip.id, 'expiry'),
  );
}

function closeClipExpiryModal() {
  closeDialog($('#clip-expiry-modal'));
}

$('#clip-expiry-cancel').addEventListener('click', closeClipExpiryModal);
$('#clip-expiry-modal').addEventListener('close', () => { expiryClipContext = null; });
$('#clip-expiry-value').addEventListener('change', () => {
  $('#clip-expiry-save').disabled = $('#clip-expiry-value').value === 'unchanged';
});
$('#clip-expiry-save').addEventListener('click', async () => {
  if (!expiryClipContext) return;
  const context = { ...expiryClipContext };
  const value = $('#clip-expiry-value').value;
  if (value === 'unchanged') {
    closeClipExpiryModal();
    return;
  }
  const button = $('#clip-expiry-save');
  button.disabled = true;
  try {
    await updateClipMetadata(
      context.boardId,
      context.clipId,
      value ? { expiresIn: Number(value) } : { expiresAt: null },
    );
    closeClipExpiryModal();
  } catch {
    // updateClipMetadata already reports the error and keeps the dialog open.
  } finally {
    button.disabled = false;
  }
});

// --- Share modal ---

function openShareModal(boardId, clip, opener) {
  const url = clipLink(boardId, clip.id);
  const context = { boardId, clipId: clip.id, clip, url };
  shareClipContext = context;
  const dialog = $('#share-modal');
  const image = $('#share-qr');
  const frame = $('#share-qr-frame');
  const status = $('#share-qr-status');
  const nativeButton = $('#share-native');
  const copyButton = $('#share-copy');

  $('#share-link').value = url;
  nativeButton.hidden = typeof navigator.share !== 'function';
  nativeButton.disabled = false;
  copyButton.disabled = false;
  copyButton.textContent = t('copyLink');
  image.hidden = true;
  image.removeAttribute('src');
  status.hidden = false;
  status.textContent = t('shareQrLoading');
  frame.setAttribute('aria-busy', 'true');

  image.onload = () => {
    if (shareClipContext !== context) return;
    image.hidden = false;
    status.hidden = true;
    frame.setAttribute('aria-busy', 'false');
  };
  image.onerror = () => {
    if (shareClipContext !== context) return;
    image.hidden = true;
    status.hidden = false;
    status.textContent = t('shareQrError');
    frame.setAttribute('aria-busy', 'false');
  };

  const params = new URLSearchParams({ boardId, clipId: clip.id, lang });
  const initialFocus = nativeButton.hidden ? copyButton : nativeButton;
  openDialog(
    dialog,
    initialFocus,
    opener,
    () => clipActionElement(boardId, clip.id, 'share'),
  );
  image.src = `/api/share/qr?${params}`;
}

function closeShareModal() {
  closeDialog($('#share-modal'));
}

$('#share-link').addEventListener('focus', (event) => event.currentTarget.select());
$('#share-close').addEventListener('click', closeShareModal);
$('#share-modal').addEventListener('close', () => {
  const image = $('#share-qr');
  image.onload = null;
  image.onerror = null;
  image.removeAttribute('src');
  image.hidden = true;
  clearTimeout($('#share-copy')._copyTimeout);
  shareClipContext = null;
});

$('#share-native').addEventListener('click', async () => {
  const context = shareClipContext;
  if (!context || typeof navigator.share !== 'function') return;
  const button = $('#share-native');
  button.disabled = true;
  try {
    await navigator.share(clipSharePayload(context.clip, context.url));
    closeShareModal();
  } catch (error) {
    if (error.name !== 'AbortError') showToast(t('shareError'));
  } finally {
    button.disabled = false;
  }
});

$('#share-copy').addEventListener('click', async () => {
  const context = shareClipContext;
  if (!context) return;
  const button = $('#share-copy');
  button.disabled = true;
  try {
    await copyText(context.url);
    showToast(t('linkCopied'));
    clearTimeout(button._copyTimeout);
    button.textContent = `✓ ${t('copied')}`;
    button._copyTimeout = setTimeout(() => { button.textContent = t('copyLink'); }, 1500);
  } catch {
    showToast(t('copyFailed'));
  } finally {
    button.disabled = false;
  }
});

// --- Storage and maintenance modal ---

function formatStorageSize(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) return `${value} B`;
  if (value < 1024 ** 2) return `${(value / 1024).toFixed(1)} KB`;
  if (value < 1024 ** 3) return `${(value / (1024 ** 2)).toFixed(1)} MB`;
  return `${(value / (1024 ** 3)).toFixed(2)} GB`;
}

function addStorageDetail(list, label, value) {
  const term = document.createElement('dt');
  term.textContent = label;
  const description = document.createElement('dd');
  description.textContent = String(value);
  list.append(term, description);
}

async function loadStorageStatus() {
  const section = $('#storage-status');
  const label = $('#storage-usage-label');
  const refresh = $('#storage-refresh');
  section.setAttribute('aria-busy', 'true');
  label.textContent = t('storageLoading');
  refresh.disabled = true;
  try {
    const status = await api('GET', '/status');
    if (Number.isSafeInteger(status.limits?.maxBulkDelete) && status.limits.maxBulkDelete > 0) {
      bulkDeleteLimit = status.limits.maxBulkDelete;
    }
    const used = Number(status.storage?.usedBytes) || 0;
    const active = Number(status.storage?.activeUploadBytes) || 0;
    const max = Math.max(1, Number(status.storage?.maxBytes) || 1);
    const occupied = Math.min(max, used + active);
    const percent = Math.min(100, Math.round((occupied / max) * 100));
    const progress = $('#storage-progress');
    progress.max = max;
    progress.value = occupied;
    label.textContent = t('storageUsed', {
      used: formatStorageSize(occupied),
      max: formatStorageSize(max),
      percent,
    });
    const details = $('#storage-details');
    details.replaceChildren();
    addStorageDetail(details, t('boardsCount'), status.boards ?? 0);
    addStorageDetail(details, t('clipsCount'), status.clips ?? 0);
    addStorageDetail(details, t('connectionsCount'), status.websocketClients ?? 0);
    addStorageDetail(details, t('perBoardLimit'), status.limits?.maxClipsPerBoard ?? '—');
    addStorageDetail(details, t('totalLimit'), status.limits?.maxTotalClips ?? '—');
  } catch (error) {
    label.textContent = `${t('statusError')}: ${error.message}`;
  } finally {
    section.setAttribute('aria-busy', 'false');
    refresh.disabled = false;
  }
}

function resetCleanupPreview() {
  cleanupPreviewVersion++;
  cleanupPreviewState = null;
  $('#cleanup-result').textContent = '';
  $('#cleanup-confirm').hidden = true;
}

function cleanupRequestBody(dryRun) {
  const age = Number($('#cleanup-age').value);
  const body = { dryRun, olderThan: Date.now() - age };
  if ($('#cleanup-scope').value === 'board' || (currentUser && currentUser.role !== 'admin')) {
    body.boardId = currentBoardId;
  }
  return body;
}

function cleanupCounts(result, dryRun) {
  const source = dryRun ? result.matched : result.deleted;
  const boards = Number(source?.boards) || 0;
  const clipsCount = Number(source?.clips) || 0;
  const orphans = Number(source?.orphans) || 0;
  const count = boards + clipsCount + orphans;
  const bytes = Number(result.reclaimedBytes) || 0;
  return { count, bytes, boards, clips: clipsCount, orphans };
}

function openStorageModal(event) {
  resetCleanupPreview();
  setHeaderToolsOpen(false);
  openDialog(
    $('#storage-modal'),
    $('#storage-title'),
    event?.currentTarget,
    $('#header-menu-toggle'),
  );
  loadStorageStatus();
}

$('#storage-refresh').addEventListener('click', loadStorageStatus);
$('#storage-close').addEventListener('click', () => closeDialog($('#storage-modal')));
$('#storage-modal').addEventListener('close', resetCleanupPreview);
$('#cleanup-scope').addEventListener('change', resetCleanupPreview);
$('#cleanup-age').addEventListener('change', resetCleanupPreview);

$('#cleanup-preview').addEventListener('click', async () => {
  const button = $('#cleanup-preview');
  button.disabled = true;
  resetCleanupPreview();
  const version = cleanupPreviewVersion;
  try {
    const request = cleanupRequestBody(true);
    const result = await api('POST', '/maintenance/cleanup', request);
    if (version !== cleanupPreviewVersion) return;
    const summary = cleanupCounts(result, true);
    cleanupPreviewState = { request: { ...request, dryRun: false }, ...summary };
    $('#cleanup-result').textContent = `${t('cleanupPreviewResult', {
      count: summary.count,
      bytes: formatStorageSize(summary.bytes),
    })}. ${t('cleanupBreakdown', summary)}`;
    $('#cleanup-confirm').hidden = summary.count === 0;
  } catch (error) {
    if (version !== cleanupPreviewVersion) return;
    $('#cleanup-result').textContent = `${t('cleanupError')}: ${error.message}`;
  } finally {
    button.disabled = false;
  }
});

$('#cleanup-confirm').addEventListener('click', async () => {
  const preview = cleanupPreviewState;
  if (!preview) return;
  const message = t('cleanupConfirmPrompt', {
    count: preview.count,
    bytes: formatStorageSize(preview.bytes),
  });
  if (!confirm(message)) return;
  const button = $('#cleanup-confirm');
  button.disabled = true;
  $('#cleanup-preview').disabled = true;
  try {
    const result = await api('POST', '/maintenance/cleanup', preview.request);
    if (cleanupPreviewState !== preview) return;
    const summary = cleanupCounts(result, false);
    $('#cleanup-result').textContent = `${t('cleanupDone', {
      count: summary.count,
      bytes: formatStorageSize(summary.bytes),
    })}. ${t('cleanupBreakdown', summary)}`;
    cleanupPreviewState = null;
    button.hidden = true;
    await loadStorageStatus();
    scheduleClipsReconcile(0);
  } catch (error) {
    if (cleanupPreviewState !== preview) return;
    $('#cleanup-result').textContent = `${t('cleanupError')}: ${error.message}`;
  } finally {
    button.disabled = false;
    $('#cleanup-preview').disabled = false;
  }
});

// --- Init ---

stripTokenFromUrl();
initTheme();
$('#theme-toggle').addEventListener('click', toggleTheme);
updateStaticTexts();
showSecureContextWarning();
updateNotificationButton();
renderConnectionStatus();

[
  $('#new-board-modal'),
  $('#unlock-modal'),
  $('#manage-board-modal'),
  $('#clip-expiry-modal'),
  $('#share-modal'),
  $('#storage-modal'),
  $('#board-password-modal'),
  $('#admin-modal'),
  $('#user-modal'),
].forEach((dialog) => { if (dialog) prepareDialog(dialog); });
$('#add-board-btn').addEventListener('click', openNewBoardModal);
$('#manage-board-btn').addEventListener('click', (event) => {
  const board = boards.find(item => item.id === currentBoardId);
  if (board && board.id !== 'default') openManageBoardModal(board, event.currentTarget);
});
$('#header-menu-toggle').addEventListener('click', () => {
  setHeaderToolsOpen($('#header-menu-toggle').getAttribute('aria-expanded') !== 'true');
});
$('#storage-btn').addEventListener('click', openStorageModal);
$('#retry-btn').addEventListener('click', () => {
  stopRealtime();
  setApiState('loading');
  connectWS();
  syncFromServer();
});
$('#notification-btn').addEventListener('click', async () => {
  if (!('Notification' in window) || Notification.permission !== 'default') return;
  try {
    await Notification.requestPermission();
  } catch {
    // The browser may reject permission prompts without changing state.
  }
  updateNotificationButton();
  setHeaderToolsOpen(false);
});

document.addEventListener('click', (event) => {
  const target = event.target;
  if (target instanceof Node
    && !$('#header-tools').contains(target)
    && !$('#header-menu-toggle').contains(target)) {
    setHeaderToolsOpen(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  if ($('#header-menu-toggle').getAttribute('aria-expanded') === 'true') {
    event.preventDefault();
    setHeaderToolsOpen(false);
    $('#header-menu-toggle').focus();
  }
});

let sessionRetryTimer = null;

function stopSessionRetry() {
  clearTimeout(sessionRetryTimer);
  sessionRetryTimer = null;
}

async function restoreSession(delay = 1500) {
  stopSessionRetry();
  try {
    const data = await api('GET', '/auth/me');
    if (!data.user) return showLogin();
    return startSession(data.user);
  } catch (error) {
    if (sessionActive || error.name === 'AbortError') return;
    if (error.status === 404) return startSession(null);
    showLogin();
    if (!error.status || error.status >= 500) {
      $('#login-error').textContent = t(navigator.onLine ? 'syncError' : 'offline');
      $('#login-error').classList.remove('hidden');
      // An offline service worker navigation can still report navigator.onLine.
      sessionRetryTimer = setTimeout(() => restoreSession(Math.min(delay * 2, 30000)), delay);
    }
  }
}

function applySessionUi() {
  $('#storage-export').hidden = currentUser?.role !== 'admin';
  $('#storage-backup-note').hidden = currentUser?.role !== 'admin';
  const scope = $('#cleanup-scope');
  scope.options[1].disabled = Boolean(currentUser) && currentUser.role !== 'admin';
  scope.value = 'board';
  const adminBtn = $('#admin-btn');
  const logoutBtn = $('#logout-btn');
  if (adminBtn) adminBtn.classList.toggle('hidden', currentUser?.role !== 'admin');
  if (logoutBtn) logoutBtn.classList.toggle('hidden', !currentUser);
  const addBoard = $('#add-board-btn');
  if (addBoard) addBoard.hidden = Boolean(currentUser) && currentUser.role !== 'admin';
}

function showLogin() {
  $('#login-screen')?.classList.remove('hidden');
}

function startSession(user) {
  currentUser = user;
  sessionActive = true;
  stopSessionRetry();
  drafts = readDrafts();
  $('#login-password').value = '';
  $('#login-error').classList.add('hidden');
  $('#login-screen')?.classList.add('hidden');
  applySessionUi();
  connectWS();
  return syncFromServer();
}

async function login(username, password) {
  stopSessionRetry();
  const data = await api('POST', '/auth/login', { username, password });
  return startSession(data.user);
}

function logout() {
  api('POST', '/auth/logout').catch(() => {});
  handleAuthenticationExpired();
}

let boardPasswordBoardId = null;
let pendingUnlock = null;

function openBoardPasswordModal(boardId) {
  const dialog = $('#board-password-modal');
  if (!dialog || (dialog.open && boardPasswordBoardId === boardId)) return;
  pendingUnlock = null;
  boardPasswordBoardId = boardId;
  const board = boards.find(item => item.id === boardId);
  $('#board-password-title').textContent = t('boardPassword');
  $('#board-password-desc').textContent = t('boardPasswordPrompt');
  $('#board-password-input').value = '';
  $('#board-password-error')?.classList.add('hidden');
  if (board) {
    $('#board-password-desc').textContent = t('boardPasswordPrompt') + (board.name ? ` (${board.name})` : '');
  }
  openDialog(dialog, $('#board-password-input'));
}

$('#login-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const errorBox = $('#login-error');
  errorBox?.classList.add('hidden');
  try {
    await login($('#login-username').value.trim(), $('#login-password').value);
  } catch (error) {
    if (errorBox) {
      errorBox.textContent = error.message || t('invalidCredentials');
      errorBox.classList.remove('hidden');
    }
  }
});

async function runAdminAction(button, action) {
  const dialog = button.closest('dialog');
  dialog.querySelector('[role=alert]')?.remove();
  button.disabled = true;
  try {
    await action();
  } catch (error) {
    if (dialog.open && error.name !== 'AbortError') showAdminError(dialog, error);
  } finally {
    button.disabled = false;
  }
}

function showAdminError(dialog, error) {
  dialog.querySelector('[role=alert]')?.remove();
  const box = document.createElement('div');
  box.className = 'login-error';
  box.setAttribute('role', 'alert');
  box.textContent = error.message || t('syncError');
  dialog.querySelector('form').prepend(box);
  dialog.scrollTop = 0;
}

$('#logout-btn')?.addEventListener('click', logout);
$('#admin-btn')?.addEventListener('click', () => {
  $('#admin-modal [role=alert]')?.remove();
  if ($('#admin-modal')) openDialog($('#admin-modal'), $('#add-user-btn'));
  loadAdminUsers();
});
$('#admin-close')?.addEventListener('click', () => closeDialog($('#admin-modal')));
document.querySelectorAll('.admin-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab').forEach(item => item.classList.toggle('active', item === btn));
    document.querySelectorAll('.admin-tab-content').forEach((content) => {
      content.classList.toggle('active', content.id === `admin-${btn.dataset.tab}-tab`);
    });
  });
});

async function loadAdminUsers() {
  try {
    const users = await api('GET', '/admin/users');
    const container = $('#users-list');
    if (!container) return;
    container.replaceChildren();
    users.forEach((user) => {
      const item = document.createElement('div');
      item.className = 'user-item';
      item.innerHTML = `<div class="user-info"><span class="username"></span><span class="role"></span></div>`;
      item.querySelector('.username').textContent = user.username;
      item.querySelector('.role').textContent = user.role;
      const actions = document.createElement('div');
      actions.className = 'user-actions';
      if (user.id !== 'admin') {
        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = 'Delete';
        del.addEventListener('click', async () => {
          if (!confirm('Delete this user?')) return;
          await runAdminAction(del, async () => {
            await api('DELETE', '/admin/users/' + user.id);
            await loadAdminUsers();
          });
        });
        actions.appendChild(del);
      }
      item.appendChild(actions);
      container.appendChild(item);
    });
  } catch (error) {
    if ($('#admin-modal').open && error.name !== 'AbortError') showAdminError($('#admin-modal'), error);
  }
}

$('#add-user-btn')?.addEventListener('click', () => {
  $('#user-modal [role=alert]')?.remove();
  $('#user-modal-id').value = '';
  $('#user-modal-username').value = '';
  $('#user-modal-password').value = '';
  $('#user-modal-role').value = 'user';
  openDialog($('#user-modal'), $('#user-modal-username'));
});
$('#user-modal-cancel')?.addEventListener('click', () => closeDialog($('#user-modal')));
$('#user-modal-save')?.addEventListener('click', event => {
  runAdminAction(event.currentTarget, async () => {
    const body = {
      username: $('#user-modal-username').value.trim(),
      role: $('#user-modal-role').value,
    };
    const password = $('#user-modal-password').value;
    if (password) body.password = password;
    await api('POST', '/admin/users', body);
    $('#user-modal-password').value = '';
    closeDialog($('#user-modal'));
    await loadAdminUsers();
  });
});
$('#backup-db-btn')?.addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = '/api/admin/backup';
  link.download = 'clipboard-backup.json';
  link.click();
});
$('#clear-default-btn')?.addEventListener('click', event => {
  if (!confirm('Clear the shared Clipboard tab?')) return;
  runAdminAction(event.currentTarget, async () => {
    await api('POST', '/admin/clear-default-board');
    if (currentBoardId === 'default') await loadClips();
  });
});
$('#reset-db-btn')?.addEventListener('click', event => {
  if (!confirm('Reset all boards and files? Users are kept.')) return;
  runAdminAction(event.currentTarget, async () => {
    await api('POST', '/admin/reset-database');
    await syncFromServer();
  });
});
$('#board-password-input')?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    $('#board-password-submit')?.click();
  }
});
$('#board-password-modal').addEventListener('close', () => {
  if ($('#board-password-modal').open) return;
  if (clipTargetFromHash()?.boardId === boardPasswordBoardId) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  pendingUnlock = null;
  boardPasswordBoardId = null;
  $('#board-password-input').value = '';
});
$('#board-password-cancel')?.addEventListener('click', () => closeDialog($('#board-password-modal')));
$('#board-password-submit')?.addEventListener('click', async () => {
  if (!boardPasswordBoardId) return;
  const attempt = Symbol();
  pendingUnlock = attempt;
  try {
    const board = await api('POST', '/boards/' + boardPasswordBoardId + '/unlock', {
      password: $('#board-password-input').value,
    });
    if (pendingUnlock !== attempt || !$('#board-password-modal').open) return;
    roomAccessVersion++;
    const index = boards.findIndex(item => item.id === board.id);
    if (index !== -1) boards[index] = board;
    const linked = clipTargetFromHash()?.boardId === board.id;
    boardPasswordBoardId = null;
    closeDialog($('#board-password-modal'));
    selectBoard(board.id, { clearHash: !linked, scrollToTop: !linked });
  } catch (error) {
    if (pendingUnlock !== attempt) return;
    const box = $('#board-password-error');
    if (box) {
      box.textContent = error.message;
      box.classList.remove('hidden');
    }
  }
});

restoreSession();

window.addEventListener('offline', () => {
  stopRealtime();
  setWsState('offline');
  renderConnectionStatus();
  updateComposerState();
});

window.addEventListener('online', () => {
  if (sessionRetryTimer !== null) return restoreSession();
  updateComposerState();
  connectWS();
  syncFromServer();
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    hiddenClipCount = 0;
    updateTitle();
    syncAfterResume();
  }
});

window.addEventListener('focus', syncAfterResume);
window.addEventListener('beforeunload', () => saveDraft(currentBoardId, $('#text-input').value));
window.addEventListener('hashchange', () => {
  focusedClipHash = '';
  focusClipFromHash();
});

// Refresh time labels every 30s
setInterval(() => {
  document.querySelectorAll('[data-ts]').forEach(el => {
    el.textContent = timeAgo(Number(el.dataset.ts));
  });
  document.querySelectorAll('[data-expiry-ts]').forEach(el => {
    const remaining = Number(el.dataset.expiryTs) - Date.now();
    el.textContent = t('expiresIn', { time: remaining <= 0 ? t('justNow') : expiryLabel(remaining) });
  });
}, 30000);

// Listen for OS theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (themeMode === 'auto') applyTheme();
});

// --- Service Worker ---

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch((error) => {
    console.warn('Service worker registration failed:', error);
  });
}
