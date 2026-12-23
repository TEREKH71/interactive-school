/* Shared SPA authentication; load MSAL browser before this script. */
(() => {
  'use strict';
  const root = 'https://terekh71.github.io/interactive-school/';
  const scopes = ['https://service.flow.microsoft.com//.default'];
  let app, account;
  function init() {
    if (app) return app;
    if (!window.msal) throw new Error('Не завантажено MSAL');
    app = new msal.PublicClientApplication({
      auth: {clientId:'1a2ec520-1a3f-4e95-b3f1-a3459f30d6d4',authority:'https://login.microsoftonline.com/dfaf49f8-9b52-4199-ba02-eb488deb5394',redirectUri:root,navigateToLoginRequestUrl:false},
      cache:{cacheLocation:'sessionStorage'}
    });
    account = app.getActiveAccount() || null;
    return app;
  }
  window.PalmiraAuth = Object.freeze({
    current() { init(); return account ? {id:account.localAccountId,name:account.name,username:account.username} : null; },
    async login() {
      const r = await init().loginPopup({scopes:['openid','profile'],prompt:'select_account'});
      account = r.account; app.setActiveAccount(account);
      return this.current();
    },
    async token() {
      init(); if (!account) throw new Error('Спочатку увійдіть');
      try { return (await app.acquireTokenSilent({account,scopes})).accessToken; }
      catch(e) { if (!(e instanceof msal.InteractionRequiredAuthError)) throw e; return (await app.acquireTokenPopup({account,scopes})).accessToken; }
    },
    async logout() {
      init(); if (!account) return;
      await app.logoutPopup({account,postLogoutRedirectUri:root});
      account=null; app.setActiveAccount(null);
    }
  });
})();
