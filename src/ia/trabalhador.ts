import { pensar } from './pensar';
import type { Pedido, Resposta } from './oponente';

// Roda fora da página, para o tabuleiro não travar enquanto a IA calcula.
self.onmessage = ({ data }: MessageEvent<Pedido>) => {
  const resposta: Resposta = { id: data.id, jogada: pensar(data.posicoes, data.nivel) };
  self.postMessage(resposta);
};
