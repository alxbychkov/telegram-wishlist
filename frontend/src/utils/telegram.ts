class TelegramWebAppService {
  private static instance: TelegramWebAppService;
  private tg: any = null;
  private _isInTelegram = false;

  private constructor() {
    this.init();
  }

  public static getInstance(): TelegramWebAppService {
    if (!TelegramWebAppService.instance) {
      TelegramWebAppService.instance = new TelegramWebAppService();
    }
    return TelegramWebAppService.instance;
  }

  private init() {
    if (typeof window !== 'undefined' && (window as any).Telegram?.WebApp) {
      this.tg = (window as any).Telegram.WebApp;
      this._isInTelegram = this.tg.initData || false;

      try {
        this.tg.ready();

        if (this._isInTelegram) {
          this.tg.expand();
          this.tg.disableVerticalSwipes();

          if (['ios', 'android'].includes(this.tg.platform)) {
            this.tg.requestFullscreen();
          }
        }
      } catch (err) {
        console.warn('Telegram WebApp init error:', err);
      }
    }
  }

  public get isInTelegram(): boolean {
    return this._isInTelegram;
  }

  public get instance() {
    return this.tg;
  }

  public get user() {
    return this.tg?.initDataUnsafe?.user;
  }

  public get initData(): string {
    return this.tg?.initData || '';
  }

  public get platform(): string {
    return this.tg?.platform || 'unknown';
  }

  public get colorScheme(): 'light' | 'dark' {
    return this.tg?.colorScheme || 'light';
  }

  public get viewportHeight(): number {
    return this.tg?.viewportHeight || window.innerHeight;
  }

  // Haptic Feedback
  public impactOccurred(
    style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'medium'
  ) {
    if (!this.tg?.HapticFeedback) return;

    try {
      this.tg.HapticFeedback.impactOccurred(style);
    } catch (err) {
      console.debug('Haptic feedback not available');
    }
  }

  public notificationOccurred(type: 'error' | 'success' | 'warning') {
    if (!this.tg?.HapticFeedback) return;

    try {
      this.tg.HapticFeedback.notificationOccurred(type);
    } catch (err) {
      console.debug('Haptic feedback not available');
    }
  }

  public selectionChanged() {
    if (!this.tg?.HapticFeedback) return;

    try {
      this.tg.HapticFeedback.selectionChanged();
    } catch (err) {
      console.debug('Haptic feedback not available');
    }
  }

  // Alerts & Popups
  public showAlert(message: string): Promise<void> {
    return new Promise((resolve) => {
      if (this.tg?.showAlert) {
        try {
          this.tg.showAlert(message, () => resolve());
        } catch {
          alert(message);
          resolve();
        }
      } else {
        alert(message);
        resolve();
      }
    });
  }

  public showConfirm(message: string): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.tg?.showConfirm) {
        try {
          this.tg.showConfirm(message, (confirmed: boolean) =>
            resolve(confirmed)
          );
        } catch {
          resolve(confirm(message));
        }
      } else {
        resolve(confirm(message));
      }
    });
  }

  public showPopup(params: {
    title?: string;
    message: string;
    buttons?: Array<{
      id?: string;
      type?: 'default' | 'ok' | 'close' | 'cancel' | 'destructive';
      text?: string;
    }>;
  }): Promise<string> {
    return new Promise((resolve) => {
      if (this.tg?.showPopup) {
        try {
          this.tg.showPopup(params, (buttonId: string) => resolve(buttonId));
        } catch {
          alert(params.message);
          resolve('ok');
        }
      } else {
        alert(params.message);
        resolve('ok');
      }
    });
  }

  // Links
  public openLink(url: string, tryInstantView = false) {
    if (this.tg?.openLink) {
      try {
        this.tg.openLink(url, { try_instant_view: tryInstantView });
      } catch {
        window.open(url, '_blank');
      }
    } else {
      window.open(url, '_blank');
    }
  }

  public openTelegramLink(url: string) {
    if (this.tg?.openTelegramLink) {
      try {
        this.tg.openTelegramLink(url);
      } catch {
        window.open(url, '_blank');
      }
    } else {
      window.open(url, '_blank');
    }
  }

  // Invoice
  public openInvoice(url: string, callback?: (status: string) => void) {
    if (this.tg?.openInvoice) {
      try {
        this.tg.openInvoice(url, callback)
      } catch (err) {
        console.warn('openInvoice not available:', err)
        // Fallback
        this.openLink(url)
      }
    } else {
      // Fallback для браузера
      this.openLink(url)
    }
  }

  // App Control
  public close() {
    if (this.tg?.close) {
      try {
        this.tg.close();
      } catch (err) {
        console.warn('Close not available:', err);
      }
    }
  }

  public enableClosingConfirmation() {
    if (this.tg?.enableClosingConfirmation) {
      try {
        this.tg.enableClosingConfirmation();
      } catch (err) {
        console.warn('Closing confirmation not available:', err);
      }
    }
  }

  public disableClosingConfirmation() {
    if (this.tg?.disableClosingConfirmation) {
      try {
        this.tg.disableClosingConfirmation();
      } catch (err) {
        console.warn('Closing confirmation not available:', err);
      }
    }
  }

  // BackButton
  public showBackButton() {
    if (this.tg?.BackButton) {
      try {
        this.tg.BackButton.show();
      } catch (err) {
        console.warn('BackButton not available:', err);
      }
    }
  }

  public hideBackButton() {
    if (this.tg?.BackButton) {
      try {
        this.tg.BackButton.hide();
      } catch (err) {
        console.warn('BackButton not available:', err);
      }
    }
  }

  public onBackButtonClick(callback: () => void) {
    if (this.tg?.BackButton) {
      try {
        this.tg.BackButton.onClick(callback);
      } catch (err) {
        console.warn('BackButton not available:', err);
      }
    }
  }

  public offBackButtonClick(callback: () => void) {
    if (this.tg?.BackButton) {
      try {
        this.tg.BackButton.offClick(callback);
      } catch (err) {
        console.warn('BackButton not available:', err);
      }
    }
  }

  // MainButton
  public setMainButtonText(text: string) {
    if (this.tg?.MainButton) {
      try {
        this.tg.MainButton.setText(text);
      } catch (err) {
        console.warn('MainButton not available:', err);
      }
    }
  }

  public showMainButton() {
    if (this.tg?.MainButton) {
      try {
        this.tg.MainButton.show();
      } catch (err) {
        console.warn('MainButton not available:', err);
      }
    }
  }

  public hideMainButton() {
    if (this.tg?.MainButton) {
      try {
        this.tg.MainButton.hide();
      } catch (err) {
        console.warn('MainButton not available:', err);
      }
    }
  }

  public enableMainButton() {
    if (this.tg?.MainButton) {
      try {
        this.tg.MainButton.enable();
      } catch (err) {
        console.warn('MainButton not available:', err);
      }
    }
  }

  public disableMainButton() {
    if (this.tg?.MainButton) {
      try {
        this.tg.MainButton.disable();
      } catch (err) {
        console.warn('MainButton not available:', err);
      }
    }
  }

  public onMainButtonClick(callback: () => void) {
    if (this.tg?.MainButton) {
      try {
        this.tg.MainButton.onClick(callback);
      } catch (err) {
        console.warn('MainButton not available:', err);
      }
    }
  }

  public offMainButtonClick(callback: () => void) {
    if (this.tg?.MainButton) {
      try {
        this.tg.MainButton.offClick(callback);
      } catch (err) {
        console.warn('MainButton not available:', err);
      }
    }
  }

  public showMainButtonProgress() {
    if (this.tg?.MainButton) {
      try {
        this.tg.MainButton.showProgress();
      } catch (err) {
        console.warn('MainButton not available:', err);
      }
    }
  }

  public hideMainButtonProgress() {
    if (this.tg?.MainButton) {
      try {
        this.tg.MainButton.hideProgress();
      } catch (err) {
        console.warn('MainButton not available:', err);
      }
    }
  }

  // Theme
  public setHeaderColor(color: string) {
    if (this.tg?.setHeaderColor) {
      try {
        this.tg.setHeaderColor(color);
      } catch (err) {
        console.warn('setHeaderColor not available:', err);
      }
    }
  }

  public setBackgroundColor(color: string) {
    if (this.tg?.setBackgroundColor) {
      try {
        this.tg.setBackgroundColor(color);
      } catch (err) {
        console.warn('setBackgroundColor not available:', err);
      }
    }
  }

  // Events
  public onEvent(eventType: string, callback: () => void) {
    if (this.tg?.onEvent) {
      try {
        this.tg.onEvent(eventType, callback);
      } catch (err) {
        console.warn('onEvent not available:', err);
      }
    }
  }

  public offEvent(eventType: string, callback: () => void) {
    if (this.tg?.offEvent) {
      try {
        this.tg.offEvent(eventType, callback);
      } catch (err) {
        console.warn('offEvent not available:', err);
      }
    }
  }
}

// Экспортируем единственный инстанс
export const telegram = TelegramWebAppService.getInstance();
