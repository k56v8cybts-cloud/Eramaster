// Dieselbe Quelle ergibt die Website und die iPhone-App. „npm run app" setzt VITE_ZIEL=ios.
export const IS_APP = import.meta.env.VITE_ZIEL === 'ios';

// Die Google-Anmeldung der Website öffnet ein Browserfenster, das in der iPhone-App nicht geht.
// Bis die App ihre eigene Anmeldung hat, ist sie dort ausgeblendet.
export const LOGIN_AVAILABLE = !IS_APP;
