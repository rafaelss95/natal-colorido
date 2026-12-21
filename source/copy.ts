import { countedText, countForm, groupedNumber } from '#source/counted-text';

const longDates = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
});

export const copy = {
  text: {
    benefitCastText:
      'Crispim, Rubi, Algodão e a turma toda com nome, como o ursinho Mel e o pinguim Picolé.',
    benefitCastTitle: 'Uma turma com nome',
    benefitPauseText:
      'Em vez de rolar a tela, a criança escolhe, pinta e termina. Vale no papel e no jogo.',
    benefitPauseTitle: 'Uma pausa nos vídeos',
    benefitTableText:
      'Uma página por vez, com lápis na mão e a família por perto, nas férias ou na véspera.',
    benefitTableTitle: 'Na mesa, com você',
    benefitTabletText:
      'Abra o PDF num app de desenho e pinte com a caneta ou o dedo. Funciona no celular.',
    benefitTabletTitle: 'No tablet',
    buyFullTitle: 'Quero meu livro digital',
    buyShortTitle: 'Quero o livro',
    checkoutNote: 'Pix ou cartão de crédito.',
    christmasOfferLabel: 'Oferta de Natal',
    colorBeige: 'Bege',
    colorBlack: 'Preto',
    colorBlue: 'Azul',
    colorBrown: 'Marrom',
    colorCream: 'Creme',
    colorDarkBlue: 'Azul escuro',
    colorDarkBrown: 'Marrom escuro',
    colorDarkGray: 'Cinza escuro',
    colorDarkGreen: 'Verde escuro',
    colorDarkRed: 'Vermelho escuro',
    colorGold: 'Dourado',
    colorGray: 'Cinza',
    colorGreen: 'Verde',
    colorLightBlue: 'Azul claro',
    colorLightBrown: 'Marrom claro',
    colorLightGray: 'Cinza claro',
    colorLightGreen: 'Verde claro',
    colorLightPink: 'Rosa claro',
    colorLightYellow: 'Amarelo claro',
    colorLilac: 'Lilás',
    colorMint: 'Verde-água',
    colorNavy: 'Azul-marinho',
    colorOrange: 'Laranja',
    colorPeach: 'Pêssego',
    colorPink: 'Rosa',
    colorPurple: 'Roxo',
    colorRed: 'Vermelho',
    colorTurquoise: 'Turquesa',
    colorYellow: 'Amarelo',
    cookieAcceptLabel: 'Aceitar',
    cookieBannerPixelReassurance: 'Se recusar, paramos na hora. O site funciona igual.',
    cookieBannerPixelText: 'Medimos de qual anúncio você veio. Podemos ver o uso do site?',
    cookieBannerReassurance: 'O site funciona igual.',
    cookieBannerText: 'Tudo bem medirmos como você usa o site e de qual anúncio veio?',
    cookieBannerTitle: 'Cookies de publicidade',
    cookiePrivacyLink: 'Saiba mais',
    cookieRefuseLabel: 'Recusar',
    countdownLabel: 'A oferta acaba em',
    coverKicker: 'Livro de colorir',
    daysUnit: 'dias',
    discountOff: 'OFF',
    drawingBells: 'Sinos de Natal',
    drawingBigStocking: 'Meia cheia de brinquedos',
    drawingBunnySnowman: 'Pompom e Paçoca, os coelhinhos',
    drawingCabinNight: 'Cabana na noite estrelada',
    drawingCandyLand: 'Terra dos doces',
    drawingCardinals: 'Pitanga e Acerola, os passarinhos',
    drawingClothesline: 'Varal de inverno',
    drawingCocoa: 'Chocolate quente',
    drawingCocoaTable: 'Chocolate quente na mesa',
    drawingCookies: 'Biscoitos para o Crispim',
    drawingCrispim: 'Crispim, o Papai Noel',
    drawingDownhill: 'Rubi descendo de trenó',
    drawingElf: 'Tico, o duende',
    drawingFireplace: 'Lareira com meias',
    drawingFoxForest: 'Canela, a raposa',
    drawingFrontDoor: 'Porta de Natal',
    drawingGiftPile: 'Pilha de presentes',
    drawingGingerbreadFamily: 'A família do Gengibrinho',
    drawingGingerbreadHouse: 'A casinha do Gengibrinho',
    drawingIgloo: 'Picolé e Polvilho no iglu',
    drawingKittenGift: 'Novelo, o gatinho',
    drawingLevelDetailed: 'Detalhado',
    drawingLevelSimple: 'Simples',
    drawingLivingRoom: 'Árvore na sala',
    drawingNativity: 'Presépio',
    drawingNutcracker: 'Nozinho, o quebra-nozes',
    drawingOrnament: 'Bola de Natal',
    drawingOrnaments: 'Bolas de Natal no galho',
    drawingOwlMoon: 'Juju e Pluma, as corujas',
    drawingPenguin: 'Picolé, o pinguim',
    drawingPolarBear: 'Polvilho, o urso polar',
    drawingPuppyStocking: 'Pipoca, o cachorrinho',
    drawingReindeerForest: 'Rubi na floresta',
    drawingRooftops: 'Crispim na chaminé',
    drawingRubi: 'Rubi, a rena',
    drawingSantaLetters: 'Cartinhas para o Crispim',
    drawingSantaSack: 'Saco de presentes',
    drawingSleigh: 'Crispim e Rubi no trenó',
    drawingSnowGlobe: 'Globo de neve',
    drawingSnowflakeMandala: 'Mandala floco de neve',
    drawingSnowman: 'Algodão, o boneco de neve',
    drawingSnowmanFamily: 'Algodão e Floquinho',
    drawingStocking: 'Meia de Natal',
    drawingTeddy: 'Mel, o ursinho',
    drawingTrain: 'O trenzinho do Mel',
    drawingTree: 'Árvore com presentes',
    drawingTreeFriends: 'Rubi e Algodão na árvore',
    drawingVillage: 'Vila de Natal',
    drawingWorkshop: 'A oficina do Crispim',
    drawingWreath: 'Guirlanda',
    ebookText: 'Livro para imprimir e jogo de pintar na tela.',
    ebookTitle: 'Natal Colorido',
    exitOfferCloseLabel: 'Fechar',
    exitOfferEyebrow: 'Antes de você ir',
    exitOfferPhotoLabel:
      'Uma menina pinta um desenho do livro com giz de cera entre um homem e uma mulher, e os três sorriem.',
    exitOfferTitle: 'Ainda dá tempo de pintar em família',
    familyPhotoLabel:
      'Um menino e uma menina riem juntos à mesa com desenhos de Natal e lápis de cor.',
    faqAgeQuestion: 'Qual é a faixa etária indicada?',
    faqBonusAnswer:
      'Uma das primeiras páginas do livro traz o QR code e o link do jogo, que abre direto no navegador. Nela você também baixa os desenhos numerados para imprimir.',
    faqBonusQuestion: 'Como acesso o pinte por número?',
    faqContentsQuestion: 'O que vem no livro?',
    faqFormatAnswer:
      'Por e-mail, em PDF, depois que o pedido é confirmado. Pode levar alguns instantes, e vale olhar também o spam. Guarde a mensagem para baixar de novo quando quiser.',
    faqFormatQuestion: 'Como recebo o livro?',
    faqGiftAnswer: 'Sim. É só enviar o PDF para quem vai ganhar o presente.',
    faqGiftQuestion: 'Posso dar de presente?',
    faqGuaranteeQuestion: 'Como funcionam a garantia e o suporte?',
    faqPaymentTiming:
      ', e o livro chega por e-mail em alguns instantes. A página de pagamento pede nome, e-mail, CPF e telefone para cobrar e entregar o livro.',
    faqPriceQuestion: 'Quanto custa e quais são as formas de pagamento?',
    faqPrintQuestion: 'Como imprimo as páginas?',
    faqScreenAnswer:
      'Sim. Abra o PDF num app de desenho ou de anotação e pinte com o dedo ou com uma caneta digital. O bônus pinte por número abre no navegador: é só escolher uma cor e tocar nas áreas dela.',
    faqScreenQuestion: 'Dá para pintar no celular ou no tablet?',
    faqText: 'O Picolé responde às perguntas mais comuns.',
    faqTitle: 'Do pedido à pintura',
    finalEyebrow: 'Receba por e-mail e pinte ainda hoje',
    finalFlowDownload: 'Baixe o PDF',
    finalFlowGet: 'Garanta',
    finalFlowLabel: 'Do pedido ao desenho',
    finalFlowPaint: 'Pinte',
    finalText:
      'Mas o desenho pintado hoje pode ir para lá amanhã. Vai ter árvore azul, Papai Noel de cabelo verde e neve cor-de-rosa.',
    finalTitle: 'Ninguém cola print de vídeo na geladeira',
    footerCookiesLink: 'Cookies',
    footerExitOfferLink: 'Oferta de saída',
    footerGameLink: 'Jogo',
    footerHomeLink: 'Início',
    footerNavigationLabel: 'Links do rodapé',
    footerQuestionsLink: 'Dúvidas',
    footerText: 'Livro de colorir 100% digital. Receba por e-mail, imprima e pinte.',
    forWhomEyebrow: 'Para a família',
    forWhomTitle: 'Férias em casa, com lápis na mão',
    freeSampleButton: 'Baixar desenho grátis',
    freeSampleDescription: 'Baixe o meu desenho, imprima em A4 e separe os lápis de cor.',
    freeSampleLabel: 'Um presente para você',
    freeSampleTitle: 'Vamos pintar juntos?',
    gameBackLabel: 'Voltar para os desenhos',
    gameBackText: 'Desenhos',
    gameBadgeContinue: 'Continuar',
    gameBadgeDone: 'Pintado',
    gameCoachDone: 'Desenho completo!',
    gameCoachFreeClick: 'Clique nas partes que quiser pintar',
    gameCoachFreeTouch: 'Toque nas partes que quiser pintar',
    gameCoachNumberClick: 'Clique nas partes listradas com o',
    gameCoachNumberTouch: 'Toque nas partes listradas com o',
    gameCoachPeek: 'Assim fica o desenho pronto',
    gameComplete: 'Completar (teste)',
    gameDescription: 'Os desenhos do Natal Colorido para pintar por número na tela.',
    gameDoneNext: 'Outro desenho',
    gameDoneTitle: 'Parabéns!',
    gameDoneView: 'Ver o desenho',
    gameEraserLabel: 'Borracha',
    gameFilterAll: 'Todos',
    gameFilterDetailed: 'Detalhados',
    gameFilterSimple: 'Simples',
    gameFiltersLabel: 'Filtrar desenhos',
    gameFullscreenEnter: 'Tela cheia',
    gameFullscreenExit: 'Sair da tela cheia',
    gameIntro:
      'Escolha um desenho e pinte por número, com a cor de cada área, ou do seu jeito, no modo livre. O progresso fica salvo neste dispositivo.',
    gameListLoading: 'Carregando os desenhos...',
    gameLoading: 'Carregando o desenho...',
    gameModeFree: 'Livre',
    gameModeFreeHint: 'Pinte com as cores que quiser',
    gameModeNumber: 'Por número',
    gameModeNumberHint: 'Cada parte tem um número e a sua cor',
    gameModesLabel: 'Modo de pintura',
    gameMoreDetailed: 'Ver os desenhos detalhados',
    gameMoreSimple: 'Ver os desenhos simples',
    gamePageTitle: 'Natal Colorido: pinte na tela',
    gamePeek: 'Espiar',
    gamePeekBack: 'Voltar a pintar',
    gamePreviewFreeText: 'Com as cores que quiser.',
    gamePreviewFreeTitle: 'Ou pinte livre',
    gamePreviewPaperText: 'Todos numerados, em PDF.',
    gamePreviewPaperTitle: 'No papel também',
    gamePreviewTapText: 'A cor do número aparece.',
    gamePreviewTapTitle: 'Toque na área',
    gamePreviewTitle: 'Pinte por número na tela',
    gamePreviewVideoCaption:
      'Sem som. O Mel, o ursinho, vai sendo pintado por número no tablet, uma parte de cada vez.',
    gamePreviewVideoLabel: 'Vídeo do Mel, o ursinho, sendo pintado por número no tablet',
    gamePreviewZoomText: 'Para pintar as partes pequenas.',
    gamePreviewZoomTitle: 'Chegue mais perto',
    gameProgressLabel: 'Progresso',
    gameRestart: 'Recomeçar',
    gameRestartCancel: 'Cancelar',
    gameRestartConfirm: 'Confirmar',
    gameRestartText: 'Tem certeza que deseja apagar as cores deste desenho?',
    gameRestartTitle: 'Recomeçar o desenho',
    gameStageLabel: 'Desenho para pintar',
    gameTitle: 'Pinte na tela',
    gameToastColorDone: 'Cor completa!',
    gameToastLoadError: 'Não foi possível abrir o desenho',
    gameToastModes: 'Cada modo guarda a sua pintura',
    gameZoomFit: 'Restaurar zoom',
    gameZoomFitHint: 'Disponível depois de aumentar o zoom',
    gameZoomIn: 'Aumentar zoom',
    gameZoomOut: 'Diminuir zoom',
    giftLinkLabel: 'Quero dar de presente',
    heroBookImageLabel: 'Capa do livro Natal Colorido, com o Papai Noel e páginas coloridas',
    heroDigitalNote: 'Uma pausa nos vídeos. O PDF chega por e-mail.',
    heroGameImageLabel: 'Tela do jogo de pintar, com o ursinho todo pintado e as cores usadas',
    heroGameLabel: 'Jogo de pintar na tela',
    heroLead:
      'Receba o PDF por e-mail e imprima quantas vezes quiser. O jogo para pintar no celular ou tablet vai de presente.',
    heroSeeDrawings: 'Ver desenhos',
    heroTitleAccent: 'pintar em família',
    hoursUnit: 'horas',
    includedAdvent: 'Calendário do Advento',
    includedAdventPurpose: 'Um quadrinho para pintar por dia até o Natal chegar.',
    includedBonusTag: 'Bônus',
    includedCertificate: 'Certificado de artista',
    includedCertificatePurpose: 'Para entregar quando a criança terminar o livro.',
    includedColorIdeas: 'Ideias de cores para cada desenho',
    includedColorIdeasPurpose: 'Os desenhos já pintados, para quando faltar ideia.',
    includedGame: 'Pinte por número no papel e no jogo',
    includedGamePurpose: 'E ainda tem a pintura livre, para pintar do seu jeito.',
    includedPagesPurpose: 'Simples para as crianças menores, detalhados para as maiores.',
    includedTitle: 'O que vem no livro',
    llmsHomeLink: 'Loja do livro',
    llmsPagesTitle: 'Páginas',
    menuButtonLabel: 'Menu',
    metaDescription:
      'Natal Colorido: livro de colorir de Natal em PDF para imprimir em casa ou pintar no tablet, com Crispim, Rubi, Algodão e a turma toda.',
    minutesUnit: 'min',
    mobileBarLabel: 'Garantir o livro',
    navigationBonus: 'Bônus',
    navigationBook: 'O livro',
    navigationDrawings: 'Desenhos',
    navigationLabel: 'Seções',
    navigationQuestions: 'Dúvidas',
    offerLabelLastDay: 'Último dia da oferta',
    offerLabelLastDays: 'Últimos dias da oferta',
    pageGingerbreadHouse: 'A casinha do Gengibrinho',
    pageSleigh: 'Crispim e Rubi no trenó',
    pageTitle: 'Natal Colorido: livro de colorir de Natal em PDF',
    paymentMethods: 'Pix ou cartão de crédito',
    paymentNote: 'O livro chega no seu e-mail em alguns instantes.',
    previewColorTab: 'Colorido (inspiração)',
    previewLineTab: 'Preto e branco',
    previewModeLabel: 'Modo de prévia',
    previewsText:
      'Simples para as crianças menores e detalhados para as maiores, em traço preto. O modo colorido mostra uma ideia de como pode ficar.',
    previewsTitle: 'O que as crianças vão pintar',
    priceLabel: 'Preço',
    priceNoteLastDay: 'só até hoje',
    privacyBackLabel: 'Voltar para o livro',
    privacyDescription:
      'Como o Natal Colorido trata seus dados: medição de visitas sem cookies, gravação da navegação só com o seu aceite, pixel de anúncios até você recusar, pagamento e entrega por uma plataforma parceira e contato por e-mail.',
    privacyDeviceText:
      'O navegador guarda o tema que você escolheu, claro ou escuro, e se o aviso de saída já apareceu. Essas informações não saem do seu dispositivo. Até você fechar a aba, ele guarda também o nome da campanha que trouxe você, e esse nome vai para a plataforma de pagamento quando você clica em comprar.',
    privacyDeviceTitle: 'O que fica no seu dispositivo',
    privacyIntro:
      'Esta página explica quais dados o site do Natal Colorido usa e por quê. O site não tem cadastro nem formulário.',
    privacyLink: 'Política de privacidade',
    privacyLinksTitle: 'Origem das vendas',
    privacyMetaText:
      'O pixel de anúncios carrega quando você abre a loja. Se você clicar em Recusar, ele é interrompido na hora e não carrega nas próximas visitas. Quando carrega, registra que a pessoa abriu a loja, se viu os desenhos e a oferta, se ampliou um desenho e em qual botão de compra clicou. A compra é avisada pela plataforma de pagamento quando o pagamento é aprovado. Serve para medir anúncios e achar pessoas parecidas com quem compra. A loja não envia e-mail nem telefone para o serviço de anúncios.',
    privacyMetaTitle: 'Anúncios com pixel de terceiros',
    privacyPageTitle: 'Política de privacidade | Natal Colorido',
    privacyPurchaseText:
      'A plataforma de pagamento e entrega fica com o nome, o e-mail, o CPF ou CNPJ, o telefone e os dados de pagamento. Ela usa esses dados para cobrar, emitir o pedido e enviar o PDF e o jogo. Para recusar, não compre.',
    privacyPurchaseTitle: 'Pagamento e entrega',
    privacyRightsLead:
      'Pela Lei Geral de Proteção de Dados, artigo 18, você pode pedir confirmação, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informação sobre o compartilhamento, revogação do consentimento e oposição. Escreva para',
    privacyRightsTitle: 'Seus direitos',
    privacySessionText:
      'Registra as páginas, os cliques, a rolagem e o tamanho da tela, para entendermos onde a pessoa se confunde. Isso vale só na loja, não na página do jogo. Para recusar, clique em Recusar no aviso de cookies.',
    privacySessionTitle: 'Análise e gravação de navegação',
    privacyTitle: 'Política de privacidade',
    privacyVisitsText:
      'Mostra quantas pessoas visitam a loja e quais páginas abrem. Os números vêm somados, sem identificar ninguém e sem cookie. Para recusar, não é preciso fazer nada.',
    privacyVisitsTitle: 'Medição de visitas',
    samplesMoreDetail: 'Páginas limpas em A4, para imprimir quantas vezes quiser.',
    samplesMoreText: 'desenhos esperando no livro completo',
    secondsUnit: 'seg',
    shareCopied: 'Link copiado!',
    shareCopyLabel: 'Copiar link',
    shareImageAlt:
      'Capa do livro Natal Colorido ao lado do jogo de pintar, com o ursinho todo pintado',
    shareLabel: 'Compartilhe com quem vai gostar',
    shareTitle: 'Natal Colorido, livro de colorir digital',
    shareWhatsAppLabel: 'Compartilhar no WhatsApp',
    shareWhatsAppTooltip: 'WhatsApp',
    skipLink: 'Pular para o conteúdo',
    slideCover: 'Capa',
    themeDarkLabel: 'Usar tema escuro',
    themeDarkTitle: 'Tema escuro',
    themeLightLabel: 'Usar tema claro',
    themeLightTitle: 'Tema claro',
    videoCaptionLabel: 'Português',
    videoPause: 'Pausar vídeo',
    videoPlay: 'Reproduzir vídeo',
    zoomCloseLabel: 'Fechar',
    zoomHint: 'Ampliar',
    zoomNote: 'Esta é uma amostra. No livro, a página vem limpa.',
  },
} as const;

export const bookCopy = {
  text: {
    bookAdventSubtitle: 'Pinte um quadrinho por dia até o Natal.',
    bookAdventTitle: 'Calendário do Advento',
    bookAnswersIntro:
      'Assim fica o desenho quando cada área é pintada com a cor do seu número. Use para conferir ou para tirar uma dúvida.',
    bookAnswersTitle: 'Como fica cada desenho',
    bookCastIntro: 'Os amigos que aparecem nos desenhos. Qual é o seu favorito?',
    bookCastTitle: 'Conheça a turma',
    bookCertificateDate: 'Data',
    bookCertificateDedication: 'Este certificado vai para',
    bookCertificateReasonFirstLine: 'que pintou o Natal Colorido',
    bookCertificateReasonSecondLine: 'com muita cor e alegria.',
    bookCertificateSignature: 'Assinatura do Crispim',
    bookCertificateTitleFirstLine: 'Certificado de',
    bookCertificateTitleSecondLine: 'Artista do Natal',
    bookCharacterAlgodaoName: 'Algodão',
    bookCharacterAlgodaoRole: 'o boneco de neve',
    bookCharacterCanelaName: 'Canela',
    bookCharacterCanelaRole: 'a raposa',
    bookCharacterCrispimName: 'Crispim',
    bookCharacterCrispimRole: 'o Papai Noel',
    bookCharacterFloquinhoName: 'Floquinho',
    bookCharacterFloquinhoRole: 'o bonequinho de neve',
    bookCharacterGengibrinhoName: 'Gengibrinho',
    bookCharacterGengibrinhoRole: 'o biscoito',
    bookCharacterJujuPlumaName: 'Juju e Pluma',
    bookCharacterJujuPlumaRole: 'as corujas',
    bookCharacterMelName: 'Mel',
    bookCharacterMelRole: 'o ursinho',
    bookCharacterNoveloName: 'Novelo',
    bookCharacterNoveloRole: 'o gatinho',
    bookCharacterNozinhoName: 'Nozinho',
    bookCharacterNozinhoRole: 'o quebra-nozes',
    bookCharacterPicoleName: 'Picolé',
    bookCharacterPicoleRole: 'o pinguim',
    bookCharacterPipocaName: 'Pipoca',
    bookCharacterPipocaRole: 'o cachorrinho',
    bookCharacterPitangaAcerolaName: 'Pitanga e Acerola',
    bookCharacterPitangaAcerolaRole: 'os passarinhos',
    bookCharacterPolvilhoName: 'Polvilho',
    bookCharacterPolvilhoRole: 'o urso polar',
    bookCharacterPompomPacocaName: 'Pompom e Paçoca',
    bookCharacterPompomPacocaRole: 'os coelhinhos',
    bookCharacterRubiName: 'Rubi',
    bookCharacterRubiRole: 'a rena',
    bookCharacterTicoName: 'Tico',
    bookCharacterTicoRole: 'o duende',
    bookClosingInviteLead: 'Gostou do livro?',
    bookClosingInviteText: 'Mostre para quem também vai amar pintar:',
    bookClosingText:
      'Obrigado por levar o Natal Colorido para a sua casa. Quando terminar, imprima de novo e invente outras cores.',
    bookClosingTitle: 'Feliz Natal!',
    bookCoverBonus: 'Com calendário do Advento, certificado e ideias de cores',
    bookCoverTitleFirstLine: 'Natal',
    bookCoverTitleSecondLine: 'Colorido',
    bookGameIntro:
      'Os mesmos desenhos, agora com números. Cada número tem uma cor na paleta: é só seguir e ver o desenho aparecer.',
    bookGameNote:
      'Também dá para pintar livre, com as cores que quiser, e aproximar para as partes pequenas.',
    bookGamePaperText:
      'Baixe o PDF com todos os desenhos numerados e a paleta de cores. Imprima em A4, como o livro.',
    bookGamePaperTitle: 'No papel',
    bookGameStepChoose: 'Escolha um desenho.',
    bookGameStepColor: 'Toque numa cor da paleta.',
    bookGameStepPaint: 'Toque nas áreas com o mesmo número.',
    bookGameTabletText:
      'Aponte a câmera para o código ou toque aqui. O jogo abre direto no navegador. Escolha um desenho e toque nas áreas para pintar.',
    bookGameTabletTitle: 'No celular ou no tablet',
    bookGameTitle: 'Bônus: pinte por número',
    bookHowToBonusAdvent: 'Calendário do Advento: pinte um quadrinho por dia até o Natal.',
    bookHowToBonusCertificate: 'Certificado de Artista do Natal, para entregar quando terminar.',
    bookHowToBonusIdeas: 'Ideias de cores: todos os desenhos já pintados, para inspirar.',
    bookHowToBonusNumbers:
      'Pinte por número no papel, no celular ou no tablet: veja a próxima página.',
    bookHowToBonusTitle: 'Bônus',
    bookHowToLevelTitle: 'Escolha pelo nível',
    bookHowToPrintFit: 'Na janela de impressão, escolha "Ajustar à página".',
    bookHowToPrintRepeat: 'Imprima só as páginas escolhidas, quantas vezes quiser.',
    bookHowToPrintSheet: 'Use folha A4, na vertical.',
    bookHowToPrintTitle: 'Para imprimir',
    bookHowToScreenApp: 'Abra o PDF num app de desenho ou de anotação, no celular ou no tablet.',
    bookHowToScreenFinger: 'Pinte com o dedo ou com uma caneta digital.',
    bookHowToScreenTitle: 'Para pintar na tela',
    bookHowToTitle: 'Como usar o seu livro',
    bookIdeasIntro:
      'Os desenhos já pintados, só para inspirar. Cada um pode escolher as cores que quiser.',
    bookIdeasTitle: 'Ideias de cores',
    bookIndexContinuedTitle: 'Os desenhos (continuação)',
    bookIndexTitle: 'Os desenhos',
    bookLevelDetailed: 'Detalhado',
    bookLevelSimple: 'Simples',
    bookName: 'Natal Colorido',
    bookOwnerAge: 'Idade:',
    bookOwnerBanner: 'Este livro pertence a',
    crispimMailCertificateDate: 'Data',
    crispimMailCertificateKicker: 'Certificado oficial',
    crispimMailCertificateLead: 'O Crispim confirma que',
    crispimMailCertificatePageTitle: 'Certificado da Lista dos Bonzinhos',
    crispimMailCertificateReason: 'Por espalhar carinho e alegria o ano todo.',
    crispimMailCertificateSeal: 'Polo Norte',
    crispimMailCertificateStatement: 'está na Lista dos Bonzinhos deste Natal!',
    crispimMailCertificateTitle: 'Lista dos Bonzinhos',
    crispimMailColoringPageTitle: 'Cartões para pintar',
    crispimMailContentsCertificate: 'Certificado da Lista dos Bonzinhos.',
    crispimMailContentsGiftCard: 'Extra: cartão para quem dá o livro de presente.',
    crispimMailContentsLetter: 'Cartinha para o Crispim.',
    crispimMailContentsReply: 'Resposta do Crispim, para você completar.',
    crispimMailContentsTitle: 'O que vem aqui',
    crispimMailCoverLead:
      'A cartinha para o Crispim, a resposta dele e o certificado da Lista dos Bonzinhos',
    crispimMailCoverTitleFirstLine: 'Correio do',
    crispimMailCoverTitleSecondLine: 'Crispim',
    crispimMailCutHole: 'Fure o círculo da etiqueta e passe uma fita.',
    crispimMailCutLines: 'Recorte nas linhas tracejadas.',
    crispimMailCutNames: 'Escreva os nomes nas linhas de "Para" e "De".',
    crispimMailCutTitle: 'Para recortar',
    crispimMailFrom: 'De:',
    crispimMailGiftCardKicker: 'Presente de Natal',
    crispimMailGiftCardNote:
      'Para quem dá o Natal Colorido de presente: imprima este cartão ou mande a imagem dele pelo WhatsApp.',
    crispimMailGiftCardPageTitle: 'Extra: cartão de presente',
    crispimMailGiftCardTitle: 'Você ganhou um livro de colorir!',
    crispimMailGreetingDreams: 'Doces sonhos de Natal!',
    crispimMailGreetingGift: 'Você é um presente!',
    crispimMailGreetingGlad: 'Que alegria ter você!',
    crispimMailGreetingHappyHolidays: 'Boas Festas!',
    crispimMailGreetingHoHoHo: 'Ho, ho, ho!',
    crispimMailGreetingHug: 'Um abraço bem quentinho!',
    crispimMailGreetingJoy: 'Um Natal cheio de alegria!',
    crispimMailGreetingLetter: 'Uma cartinha para você!',
    crispimMailGreetingLight: 'Você ilumina o meu Natal!',
    crispimMailGreetingLove: 'Eu amo você!',
    crispimMailGreetingMagic: 'Magia de Natal para você!',
    crispimMailGreetingMerryChristmas: 'Feliz Natal!',
    crispimMailGreetingNewYear: 'Feliz Ano Novo!',
    crispimMailGreetingShine: 'Que o seu Natal brilhe!',
    crispimMailGreetingSweet: 'Um Natal bem docinho!',
    crispimMailGreetingTogether: 'Natal é estar junto!',
    crispimMailIntro:
      'Para viver a magia do Natal em família: a criança escreve para o Crispim, recebe a resposta dele e entra na Lista dos Bonzinhos.',
    crispimMailLetterDrawing: 'Meu desenho para você:',
    crispimMailLetterGreeting: 'Querido Crispim,',
    crispimMailLetterLearned: 'Este ano, eu aprendi a',
    crispimMailLetterLiked: 'Este ano, eu gostei muito de',
    crispimMailLetterName: 'Meu nome é',
    crispimMailLetterPageTitle: 'Cartinha para o Crispim',
    crispimMailLetterWish: 'Meu pedido de Natal é',
    crispimMailName: 'Correio do Crispim',
    crispimMailPrintColor:
      'A cartinha e os cartões para pintar saem bem em preto e branco. As outras páginas ficam lindas em cores.',
    crispimMailReplyClosing: 'Com carinho,',
    crispimMailReplyFriends: 'A Rubi me contou que você adora',
    crispimMailReplyGoodDeed: 'Eu vi que este ano você',
    crispimMailReplyKicker: 'Direto do Polo Norte',
    crispimMailReplyOpening:
      'Recebi a sua cartinha e fiquei muito feliz! A Rubi e o Algodão leram junto comigo.',
    crispimMailReplyPageTitle: 'Resposta do Crispim',
    crispimMailReplyWish: 'Fiquei muito orgulhoso de você. Tenha um Natal cheio de amor e alegria!',
    crispimMailTagTitle: 'Feliz Natal!',
    crispimMailTagsPageTitle: 'Etiquetas para os presentes',
    crispimMailTo: 'Para:',
    crispimMailUseLetter: 'Deixe a cartinha perto da árvore para o Crispim buscar.',
    crispimMailUseReply: 'Na véspera, troque a cartinha pela resposta e pelo certificado.',
    crispimMailUseTitle: 'Como usar',
    freeSampleInviteLead: 'Gostou do Crispim?',
    freeSampleInviteText: 'Venha pintar a turma toda:',
    numberedBookExample:
      'No fim, o desenho fica como este. As últimas páginas mostram todos os desenhos pintados, para conferir. Se a impressora for preto e branco, use o nome da cor que aparece embaixo de cada número.',
    numberedBookHelp: 'Imprima em folha A4, na vertical, com a opção "Ajustar à página".',
    numberedBookHowToTitle: 'Como pintar por número',
    numberedBookStepFree:
      'Áreas sem número são livres: pinte com a cor que quiser ou deixe em branco.',
    numberedBookStepLegend: 'No pé da página, cada número mostra uma cor e o nome dela.',
    numberedBookStepNumbers: 'Cada área do desenho tem um número.',
    numberedBookTitle: 'Natal Colorido: pinte por número',
    numberedBookTitleFirstLine: 'Pinte por',
    numberedBookTitleSecondLine: 'número',
    sampleWatermark: 'AMOSTRA',
  },
} as const;

export function ageNote(minimumAge: number, maximumAge: number): string {
  return `Para crianças de ${ageRange(minimumAge, maximumAge)}`;
}

export function bookClosingHelp(email: string): string {
  return `Dúvidas ou problemas com o arquivo: ${email}`;
}

export function bookGameHelp(email: string): string {
  return `Estes links são para quem tem o livro. Guarde este PDF para voltar ao jogo quando quiser. Ajuda: ${email}`;
}

export function bookHelp(email: string): string {
  return `Precisa de ajuda? Escreva para ${email}`;
}

export function bookHowToIntro(drawingCount: number): string {
  return `${countForm(drawingCount, 'É', 'São')} ${countedText(drawingCount, 'desenho', 'desenhos')} para a criança pintar do jeito que quiser. Escolha um, imprima e pinte. Pode imprimir de novo sempre que quiser.`;
}

export function bookHowToLevelDetailed(minimumAge: number, maximumAge: number): string {
  return `Detalhados: cenas para ${ageRange(minimumAge, maximumAge)}.`;
}

export function bookHowToLevelSimple(minimumAge: number, maximumAge: number): string {
  return `Simples: formas grandes, boas para ${ageRange(minimumAge, maximumAge)}.`;
}

export function bookHowToPrintPaper(paperWeightInGrams: number): string {
  return `Sulfite comum serve para lápis de cor e giz de cera. Para canetinha ou guache, use papel de ${groupedNumber(paperWeightInGrams)} g ou mais.`;
}

export function coverLead(drawingCount: number): string {
  return `${countedText(drawingCount, 'desenho', 'desenhos')} de Natal com Crispim, Rubi, Algodão e a turma toda`;
}

export function crispimMailContentsColoringCards(cardCount: number): string {
  return `${countedText(cardCount, 'cartão', 'cartões')} para pintar, ${countForm(cardCount, 'simples ou detalhado', 'simples e detalhados')}.`;
}

export function crispimMailContentsTags(tagCount: number): string {
  return `${countedText(tagCount, 'etiqueta', 'etiquetas')} para os presentes.`;
}

export function crispimMailCoverBonus(cardCount: number, tagCount: number): string {
  return `Com ${countedText(cardCount, 'cartão', 'cartões')} para pintar e ${countedText(tagCount, 'etiqueta', 'etiquetas')} de presente`;
}

export function crispimMailLetterAge(age: string): string {
  return `Tenho ${age} anos.`;
}

export function crispimMailPrintPaper(paperWeightInGrams: number): string {
  return `Papel de ${groupedNumber(paperWeightInGrams)} g deixa tudo mais firme. Sulfite comum também serve.`;
}

export function crispimMailReplyGreeting(name: string): string {
  return `Olá, ${name}!`;
}

export function discountPercent(percent: number): string {
  return `${String(percent)}%`;
}

export function exitOfferPriceText(drawingCount: number, priceRise: string): string {
  return `${countForm(drawingCount, 'É o mesmo', 'São os mesmos')} ${countedText(drawingCount, 'desenho', 'desenhos')}, só que ${priceRise} mais ${countForm(drawingCount, 'caro', 'caros')}. Compre agora e receba no seu e-mail em alguns instantes.`;
}

export function exitOfferPriceTitle(regularPriceDayNumber: number): string {
  return `No dia ${groupedNumber(regularPriceDayNumber)}, você paga o dobro`;
}

export function exitOfferText(drawingCount: number): string {
  return `O livro chega no seu e-mail em alguns instantes. Imprima hoje, junte todo mundo na mesa e ${countForm(drawingCount, 'pinte o', 'escolha o primeiro dos')} ${countedText(drawingCount, 'desenho', 'desenhos')}.`;
}

export function faqAgeAnswer(minimumAge: number, maximumAge: number): string {
  return `De ${ageRange(minimumAge, maximumAge)}. Os desenhos simples, com uma estrela, têm formas grandes, para as crianças menores. Os detalhados, com duas estrelas, trazem cenas para as maiores.`;
}

export function faqContentsAnswer(drawingCount: number): string {
  return `${countForm(drawingCount, 'É', 'São')} ${countedText(drawingCount, 'desenho', 'desenhos')} só com o contorno, ${countForm(drawingCount, 'pronto', 'prontos')} para pintar em qualquer ordem. O livro também traz um calendário do Advento, um certificado de artista e todos os desenhos já pintados, como ideias de cores. De bônus, vem a versão pinte por número.`;
}

export function faqGuaranteeAnswer(dayCount: number): string {
  return `Você tem ${countedText(dayCount, 'dia', 'dias')} para pedir o dinheiro de volta. Nesse caso, ou se precisar de ajuda, escreva para`;
}

export function faqPayment(paymentMethods: string): string {
  return `. Aceitamos ${paymentMethods}`;
}

export function faqPriceUntil(lastDayNumber: number): string {
  return `até ${groupedNumber(lastDayNumber)} de dezembro. A partir do dia ${groupedNumber(lastDayNumber + 1)},`;
}

export function faqPrintAnswer(paperWeightInGrams: number): string {
  return `Em qualquer impressora, em folha A4. Imprima quantas vezes quiser e só as páginas escolhidas. ${bookHowToPrintPaper(paperWeightInGrams)}`;
}

export function footerSignature(year: number): string {
  return `© ${String(year)} Natal Colorido`;
}

export function gameColorCount(colorCount: number): string {
  return countedText(colorCount, 'cor', 'cores');
}

export function gameColorNameLabel(colorNumber: number, name: string): string {
  return `Cor ${String(colorNumber)}: ${name}`;
}

export function gameDoneSummary(minuteCount: number): string {
  return `Sua obra de arte ficou pronta em ${countedText(minuteCount, 'minuto', 'minutos')}.`;
}

export function gamePreviewText(minimumAge: number): string {
  return `Um jogo para pintar no celular ou no tablet, com a mesma turma do livro. ${minimumAgeNote(minimumAge)}.`;
}

export function gameProgressText(percent: number): string {
  return `${String(percent)}% pintado`;
}

export function gameToastWrongColor(colorNumber: number): string {
  return `Aqui é a cor ${String(colorNumber)}`;
}

export function guaranteeNote(dayCount: number): string {
  return `Garantia de ${countedText(dayCount, 'dia', 'dias')} com devolução do seu dinheiro.`;
}

export function heroBookLabel(drawingCount: number): string {
  return `Livro digital com ${countedText(drawingCount, 'desenho', 'desenhos')}`;
}

export function heroTitle(drawingCount: number): string {
  return `${countedText(drawingCount, 'desenho', 'desenhos')} de Natal para imprimir hoje e`;
}

export function includedPages(drawingCount: number): string {
  return `${countedText(drawingCount, 'desenho', 'desenhos')} de Natal, ${countForm(drawingCount, 'simples ou detalhado', 'simples e detalhados')}`;
}

export function minimumAgeNote(minimumAge: number): string {
  return `Ideal a partir de ${countedText(minimumAge, 'ano', 'anos')}`;
}

export function numberedBookLead(drawingCount: number): string {
  return `${countForm(drawingCount, 'O mesmo', 'Os mesmos')} ${countedText(drawingCount, 'desenho', 'desenhos')}, com um número em cada área e a cor certa no pé da página`;
}

export function numberedBookStepOrder(firstNumber: number): string {
  return `Pinte todas as áreas do número ${groupedNumber(firstNumber)} com a cor ${groupedNumber(firstNumber)}, depois as do ${groupedNumber(firstNumber + 1)}, e assim por diante.`;
}

export function paymentSummary(guaranteeDayCount: number): string {
  return `Pix ou cartão · Garantia de ${countedText(guaranteeDayCount, 'dia', 'dias')}`;
}

export function priceDeadline(lastDayNumber: number, monthNumber: number): string {
  return `até ${groupedNumber(lastDayNumber)}/${groupedNumber(monthNumber)}`;
}

export function priceNote(lastDayNumber: number): string {
  return `até ${groupedNumber(lastDayNumber)} de dezembro`;
}

export function priceNoteLastDays(lastDayNumber: number): string {
  return `só ${priceNote(lastDayNumber)}`;
}

export function pricePerPage(price: string): string {
  return `(${price} por desenho)`;
}

export function privacyLinksText(retentionDayCount: number): string {
  return `Os botões de compra informam à plataforma de pagamento e entrega que a pessoa veio do site e de qual anúncio ou campanha, quando o link de divulgação tem essa informação. Isso serve só para sabermos quais divulgações funcionam. Com seu aceite, guardamos a referência do clique no anúncio por até ${countedText(retentionDayCount, 'dia', 'dias')}. A plataforma de pagamento recebe um código aleatório. Se o pagamento for aprovado, enviamos ao serviço de anúncios a referência, o identificador do pedido, a data, o valor e a moeda.`;
}

export function privacyUpdated(date: Date): string {
  return `Atualizada em ${longDates.format(date)}.`;
}

export function sampleNote(sampleCount: number, drawingCount: number): string {
  return `Você está vendo ${groupedNumber(sampleCount)} ${countForm(drawingCount, 'do', 'dos')} ${countedText(drawingCount, 'desenho', 'desenhos')}, em tamanho reduzido. Abra um desenho para ampliar. As cores do modo colorido são só ilustrativas.`;
}

export function samplesMoreCount(sampleCount: number): string {
  return `+${groupedNumber(sampleCount)}`;
}

export function shareMessage(url: string): string {
  return `Achei este livro de colorir de Natal para as crianças: ${url}`;
}

export function viewSlide(label: string): string {
  return `Ver ${label}`;
}

export function zoomPageLabel(title: string): string {
  return `Ampliar ${title}`;
}

function ageRange(minimumAge: number, maximumAge: number): string {
  return `${groupedNumber(minimumAge)} a ${countedText(maximumAge, 'ano', 'anos')}`;
}
