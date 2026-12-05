import { Capacitor } from '@capacitor/core';

/** True inside the iPhone/iPad app built with Capacitor, false on the website. */
export const isNativeApp = Capacitor.isNativePlatform();
