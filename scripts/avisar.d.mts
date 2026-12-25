interface Aviso {
  username: string;
  avatar_url: string;
  content: string;
  allowed_mentions: { parse: string[] };
  embeds: { title: string; url: string; description: string; color: number }[];
}

export function jaAvisou(
  execucoes: { display_title: string; conclusion: string | null; created_at: string }[],
  agora: Date,
): boolean;
export function montarAviso(agora: Date, inicio: string, site: string, marcar: boolean): Aviso;
export function enviarAviso(webhook: string, aviso: object, tentativas?: number): Promise<void>;
