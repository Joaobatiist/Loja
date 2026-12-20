// Dados de contato usados na vitrine. Altere aqui para refletir em todo o site.
export const CONTATO = {
  empresa: 'Limpa Tech',
  whatsapp: '557599801234', // com DDI 55 + DDD, só números (formato exigido pelo wa.me)
  whatsappExibicao: '(75) 9980-1234',
  telefone: '+5571999222524',
  telefoneExibicao: '(71) 99922-2524',
  email: 'limpatechmaterialdelimpeza@gmail.com',
  instagram: 'https://www.instagram.com/limpatechlimpeza/',
  instagramUsuario: '@limpatechlimpeza',
  cnpj: '02.926.607/0001-22'
};

export const linkWhatsApp = (mensagem) =>
  `https://wa.me/${CONTATO.whatsapp}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`;
