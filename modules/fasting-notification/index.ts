import { requireNativeModule } from "expo-modules-core";

export interface OngoingNotificationOptions {
  title: string;
  body: string;
  /** Fim da meta (epoch ms): o cronômetro conta até aqui e a notificação some ao chegar. */
  endsAt: number;
  /** Link aberto ao tocar na notificação, ex. fastic://jejum-ativo?protocolId=protocol-2 */
  deepLink: string;
}

interface FastingNotificationModule {
  showOngoing(options: OngoingNotificationOptions): Promise<void>;
  cancelOngoing(): Promise<void>;
}

// Notificação fixa com cronômetro nativo do Android: continua contando com o app fechado.
export default requireNativeModule<FastingNotificationModule>("FastingNotification");
