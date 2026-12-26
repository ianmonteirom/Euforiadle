interface Aviso {
  username: string;
  avatar_url: string;
  content: string;
  allowed_mentions: { parse: string[] };
  embeds: { title: string; url: string; description: string; color: number }[];
}

export function planejar(agora: Date): { dia: string; espera: number } | null;
export function montarAviso(agora: Date, inicio: string, site: string, marcar: boolean): Aviso;
export function enviarAviso(webhook: string, aviso: object, tentativas?: number): Promise<void>;
