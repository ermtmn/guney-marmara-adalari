// Adalardaki dernekler. Yeni dernek eklemek için listeye bir kayıt eklemeniz yeterli.
// ada: derneğin bağlı olduğu ada, konum: köy/mahalle (varsa)
// logo: derneğin kendi sitesinden alınmış resmi logosu (assets/dernekler/)
// logoZemin: logo açık renkliyse arkasına konacak zemin rengi (isteğe bağlı)
// calismalar: öne çıkan çalışma ve projeler (kısa etiketler)
// en / de: İngilizce ve Almanca tanım ve çalışmalar (site İngilizce açıldığında; dernek adları özgün haliyle kalır)
// linkler: [görünen ad, adres]. İlk link "ana" düğme olarak gösterilir.
window.DERNEK_VERISI = {
  guncelleme: "2026-11-25",
  dernekler: [
    {
      ad: "Ekinlik Adası Sosyal Kültürel Yardımlaşma ve Dayanışma Derneği",
      ada: "Ekinlik Adası",
      logo: "assets/dernekler/ekinlik.png",
      konum: "Ekinlik, Marmara / Balıkesir",
      tanim: "Ekinlik Adası'nın ihtiyaçlarını takip eden ve ada halkının sesi olmayı amaçlayan dernek. Ulaşım, çevre düzenlemesi, yangına hazırlık ve ağaçlandırma gibi konularda çalışıyor; kültürel etkinliklerle adanın sosyal yaşamını canlı tutuyor.",
      calismalar: ["Uçurtma Festivali", "Ekinlik Adası Kermesi", "Kitap sohbetleri", "Yangına hazırlık", "Ağaçlandırma"],
      en: {"tanim": "An association that follows Ekinlik Island's needs and aims to be the voice of the islanders. It works on transport, environmental improvement, fire preparedness and tree planting, and keeps the island's social life alive with cultural events.", "calismalar": ["Kite Festival", "Ekinlik Island Charity Fair", "Book talks", "Fire preparedness", "Tree planting"]},
      de: {"tanim": "Ein Verein, der die Bedürfnisse der Insel Ekinlik im Blick behält und die Stimme der Inselbewohner sein will. Er arbeitet zu Verkehr, Umweltgestaltung, Brandschutz und Aufforstung und hält das soziale Leben der Insel mit Kulturveranstaltungen lebendig.", "calismalar": ["Drachenfest", "Basar der Insel Ekinlik", "Buchgespräche", "Brandschutz", "Aufforstung"]},
      linkler: [
        ["Web sitesi", "https://www.ekinlikadasi.com/"],
        ["İletişim", "https://www.ekinlikadasi.com/%C4%B0leti%C5%9Fim/"],
        ["Instagram", "https://www.instagram.com/ekinlikadasi"],
        ["Facebook", "https://www.facebook.com/groups/1644040445865914/"],
        ["YouTube", "https://www.youtube.com/@ekinlikadasi"]
      ]
    },
    {
      ad: "Galimi Çınarlı Kırsal Kalkınma ve Turizm Derneği",
      ada: "Marmara Adası",
      logo: "assets/dernekler/galimi-cinarli.png",
      konum: "Çınarlı (Galimi) Mahallesi, Marmara / Balıkesir",
      tanim: "İnsana, ekolojik dengeye ve tarihsel-kültürel mirasa saygıyı ilke edinen dernek. Tarım, turizm, hayvancılık ve kültür alanındaki çalışmalarla kırsal kalkınmayı ve turizmi destekliyor; Marmara, Avşa ve Ekinlik adalarında kültür-sanat projeleri yürütüyor.",
      calismalar: ["Marmara Adası Edebiyat Günleri", "Marmara AKS", "Slow Food Topluluğu", "Teneke Kayık", "Ada Okuryazarlığı / Mavi Okul"],
      en: {"tanim": "An association founded on respect for people, the ecological balance and historical and cultural heritage. It supports rural development and tourism through work in farming, tourism, livestock and culture, and runs arts and culture projects on Marmara, Avşa and Ekinlik islands.", "calismalar": ["Marmara Island Literature Days", "Marmara AKS", "Slow Food Community", "Teneke Kayık (Tin Boat)", "Island literacy / Blue School"]},
      de: {"tanim": "Ein Verein, der Respekt vor Mensch, ökologischem Gleichgewicht und historisch-kulturellem Erbe zu seinem Grundsatz macht. Mit Arbeit in Landwirtschaft, Tourismus, Viehzucht und Kultur fördert er die ländliche Entwicklung und den Tourismus und betreibt Kunst- und Kulturprojekte auf Marmara, Avşa und Ekinlik.", "calismalar": ["Literaturtage der Insel Marmara", "Marmara AKS", "Slow-Food-Gemeinschaft", "Teneke Kayık (Blechboot)", "Insel-Lesekompetenz / Blaue Schule"]},
      linkler: [
        ["Web sitesi", "https://galimicinarlidernegi.com/"],
        ["Projeler: Marmara AKS", "https://marmaraaks.galimicinarlidernegi.com/"],
        ["İletişim", "https://galimicinarlidernegi.com/iletisim/"],
        ["Instagram", "https://www.instagram.com/galimicinarlidernegi/"],
        ["Facebook", "https://www.facebook.com/cinarligalimidernegi/"],
        ["YouTube", "https://www.youtube.com/@galimicnarlkrsalkalknmavet4468"]
      ]
    },
    {
      ad: "Gündoğdu Köyü Kalkındırma ve Güzelleştirme Derneği",
      ada: "Marmara Adası",
      logo: "assets/dernekler/gundogdu.png",
      konum: "Gündoğdu Mahallesi, Marmara / Balıkesir · 1988",
      tanim: "Doğayı korumak, kültürü yaşatmak ve geleceği inşa etmek için çalışan köklü dernek. Deniz ekolojisi, kültür ve kırsal kalkınma alanında projeler yürütüyor; yapay resiflerle deniz yaşamını destekliyor, denizdeki hayalet ağları temizliyor.",
      calismalar: ["Yapay Resifler", "Hayalet Ağlar", "Marmara Adası Edebiyat Günleri", "Marmara Kültürleri Ağı", "Marmara AKS"],
      en: {"tanim": "A long-established association working to protect nature, keep culture alive and build the future. It runs projects in marine ecology, culture and rural development, supports sea life with artificial reefs and clears ghost nets from the sea.", "calismalar": ["Artificial reefs", "Ghost nets", "Marmara Island Literature Days", "Marmara Cultures Network", "Marmara AKS"]},
      de: {"tanim": "Ein traditionsreicher Verein, der sich für den Schutz der Natur, den Erhalt der Kultur und die Gestaltung der Zukunft einsetzt. Er betreibt Projekte zu Meeresökologie, Kultur und ländlicher Entwicklung, unterstützt das Meeresleben mit künstlichen Riffen und entfernt Geisternetze aus dem Meer.", "calismalar": ["Künstliche Riffe", "Geisternetze", "Literaturtage der Insel Marmara", "Netzwerk Marmara-Kulturen", "Marmara AKS"]},
      linkler: [
        ["Web sitesi", "https://gundogduder.com/"],
        ["Projeler", "https://gundogduder.com/projeler"],
        ["Adadaki STK'lar", "https://gundogduder.com/marmara/stk"],
        ["İletişim", "https://gundogduder.com/iletisim"],
        ["Instagram", "https://www.instagram.com/gundogdukoyuder"],
        ["Facebook", "https://www.facebook.com/gundogduder"],
        ["YouTube", "https://www.youtube.com/@gundogdukoyukalkndrmaveguz2051"],
        ["X", "https://twitter.com/gundogdukoyuder"]
      ]
    },
    {
      ad: "MARMADER: Marmara Adaları Kültür ve Dayanışma Derneği",
      ada: "Marmara Adası",
      logo: "assets/dernekler/marmader.png",
      logoZemin: "#174f6b",
      konum: "Marmara / Balıkesir · Güney Marmara Adaları geneli",
      tanim: "Güney Marmara Adaları'nın kültürel mirasını korumaya ve adalılar arasındaki dayanışmayı güçlendirmeye odaklanan dernek. Tarih, arkeoloji, turizm, tarım ve balıkçılık alanlarında çalışıyor; adaların zeytinini, şarabını, lezzetlerini ve geleneklerini tanıtıyor.",
      calismalar: ["Turizm Komisyonu", "Zeytin ve Adakarası", "Hıdırellez", "Adaya has lezzetler", "Tarihi yapılar"],
      en: {"tanim": "An association focused on protecting the cultural heritage of the South Marmara Islands and strengthening solidarity among islanders. It works in history, archaeology, tourism, farming and fishing, and promotes the islands' olives, wine, food and traditions.", "calismalar": ["Tourism Committee", "Olives and Adakarası grapes", "Hıdırellez", "Island specialities", "Historic buildings"]},
      de: {"tanim": "Ein Verein, der sich auf den Schutz des kulturellen Erbes der südlichen Marmara-Inseln und die Stärkung der Solidarität unter den Inselbewohnern konzentriert. Er arbeitet in Geschichte, Archäologie, Tourismus, Landwirtschaft und Fischerei und macht Oliven, Wein, Spezialitäten und Traditionen der Inseln bekannt.", "calismalar": ["Tourismuskommission", "Oliven und Adakarası-Trauben", "Hıdırellez", "Inselspezialitäten", "Historische Bauten"]},
      linkler: [
        ["Web sitesi", "https://marmader.org.tr/"],
        ["İletişim", "https://marmader.org.tr/iletisim/"],
        ["Üye ol", "https://marmader.org/uye-ol/"],
        ["Instagram", "https://www.instagram.com/marmarader/"],
        ["Facebook", "https://www.facebook.com/pg/marmaradernegi"],
        ["X", "https://twitter.com/marmaradernegi"],
        ["LinkedIn", "https://www.linkedin.com/in/marmaradernegi/"]
      ]
    },
    {
      ad: "Marmara Adası Asmalı Köyü Kültür ve Dayanışma Derneği",
      ada: "Marmara Adası",
      logo: "assets/dernekler/asmali.png",
      konum: "Asmalı Mahallesi, Marmara / Balıkesir · 2001",
      tanim: "Asmalı köyünün kültürel mirasını korumak ve yaşatmak için çalışan dernek. Şenlikler, festivaller ve çevre çalışmalarıyla köy yaşamını canlı tutuyor, köyle ilgili haber ve etkinlikleri duyuruyor.",
      calismalar: ["Asmalı Çocuk Şenliği", "Açık Hava Film Festivali", "Balık Ekmek Festivali", "Hayalet ağ temizliği"],
      en: {"tanim": "An association working to protect and keep alive the cultural heritage of Asmalı village. It keeps village life lively with fairs, festivals and environmental work, and shares village news and events.", "calismalar": ["Asmalı Children's Fair", "Open-Air Film Festival", "Fish Sandwich Festival", "Ghost net clean-up"]},
      de: {"tanim": "Ein Verein, der das kulturelle Erbe des Dorfes Asmalı schützt und lebendig hält. Mit Festen, Festivals und Umweltarbeit hält er das Dorfleben lebendig und teilt Neuigkeiten und Veranstaltungen aus dem Dorf.", "calismalar": ["Kinderfest Asmalı", "Open-Air-Filmfestival", "Fischbrötchen-Festival", "Geisternetz-Säuberung"]},
      linkler: [
        ["Web sitesi", "https://www.asmalider.org.tr/"],
        ["Çalışmalar", "https://asmalider.org.tr/calismalar"],
        ["İletişim", "https://asmalider.org.tr/iletisim"],
        ["Instagram", "https://www.instagram.com/asmali.der"],
        ["Facebook", "https://www.facebook.com/asmali.der"]
      ]
    },
    {
      ad: "Marmara Adası Dostları Derneği",
      ada: "Marmara Adası",
      konum: "Marmara / Balıkesir",
      tanim: "Adanın kültürel zenginliklerini yaşatmaya çalışan gönüllü bir topluluk. Gündoğdu ve Galimi Çınarlı dernekleriyle birlikte Marmara Adası Edebiyat Günleri'nin ortak düzenleyicilerinden.",
      calismalar: ["Marmara Adası Edebiyat Günleri"],
      en: {"tanim": "A volunteer community working to keep the island's cultural riches alive. Together with the Gündoğdu and Galimi Çınarlı associations, it co-organises the Marmara Island Literature Days.", "calismalar": ["Marmara Island Literature Days"]},
      de: {"tanim": "Eine ehrenamtliche Gemeinschaft, die den kulturellen Reichtum der Insel lebendig hält. Gemeinsam mit den Vereinen Gündoğdu und Galimi Çınarlı ist sie Mitveranstalter der Literaturtage der Insel Marmara.", "calismalar": ["Literaturtage der Insel Marmara"]},
      linkler: [
        ["Bilgi kaynağı: Gündoğdu STK listesi", "https://gundogduder.com/marmara/stk"]
      ]
    },
    {
      ad: "Topağaç Köyü Kalkındırma ve Güzelleştirme Derneği",
      ada: "Marmara Adası",
      konum: "Topağaç Mahallesi, Marmara / Balıkesir",
      tanim: "Marmara Adası Topağaç Mahallesi'nde faaliyet gösteren dernek. Köy yaşamının sürdürülebilirliğine ve mahallenin kalkınmasına katkı sağlıyor.",
      calismalar: ["Köy kalkınması"],
      en: {"tanim": "An association active in Topağaç on Marmara Island. It contributes to the sustainability of village life and the development of the neighbourhood.", "calismalar": ["Village development"]},
      de: {"tanim": "Ein Verein im Ortsteil Topağaç auf der Insel Marmara. Er trägt zur Nachhaltigkeit des Dorflebens und zur Entwicklung des Ortes bei.", "calismalar": ["Dorfentwicklung"]},
      linkler: [
        ["Bilgi kaynağı: Gündoğdu STK listesi", "https://gundogduder.com/marmara/stk"]
      ]
    },
    {
      ad: "Marmara Adaları Kültürel Miras Araştırma Derneği",
      ada: "Marmara Adası",
      logo: "assets/dernekler/marmara-kulturel-miras.png",
      konum: "Marmara Adaları geneli",
      tanim: "Marmara Adaları'nın kültürel mirasını araştıran, koruyan ve gelecek kuşaklara aktarmayı amaçlayan bir sivil toplum girişimi. Derneğin web sitesi şu an yapım aşamasında.",
      calismalar: ["Kültürel miras araştırmaları"],
      en: {"tanim": "A civil society initiative that researches and protects the cultural heritage of the Marmara Islands and aims to pass it on to future generations. The association's website is under construction.", "calismalar": ["Cultural heritage research"]},
      de: {"tanim": "Eine zivilgesellschaftliche Initiative, die das kulturelle Erbe der Marmara-Inseln erforscht, schützt und an künftige Generationen weitergeben will. Die Website des Vereins befindet sich im Aufbau.", "calismalar": ["Erforschung des Kulturerbes"]},
      linkler: [
        ["Web sitesi", "https://www.marmarakulturelmiras.com/tr"],
        ["E-posta", "mailto:marmaraadalarikulturelmirasi@gmail.com"]
      ]
    },
    {
      ad: "Paşalimanı Adası Paşalimanı Köyü Sosyal Dayanışma ve Güzelleştirme Derneği",
      ada: "Paşalimanı Adası",
      konum: "Paşalimanı Mahallesi, Erdek / Balıkesir · 2025",
      tanim: "Paşalimanı köylüleri ve adayı sevenler arasında dayanışmayı güçlendirmek ve köyü güzelleştirmek amacıyla 2025 yılında kurulan dernek.",
      calismalar: ["Köy güzelleştirme", "Sosyal dayanışma"],
      en: {"tanim": "An association founded in 2025 to strengthen solidarity among the people of Paşalimanı village and those who love the island, and to improve the village.", "calismalar": ["Village improvement", "Social solidarity"]},
      de: {"tanim": "Ein 2025 gegründeter Verein, der die Solidarität zwischen den Bewohnern von Paşalimanı und allen, die die Insel lieben, stärken und das Dorf verschönern will.", "calismalar": ["Dorfverschönerung", "Soziale Solidarität"]},
      linkler: [
        ["Bilgi kaynağı: Dernek Gücü", "https://dernekgucu.com/dernek/pasalimani-adasi-pasalimani-koyu-sosyal-dayanisma-ve-guzellestirme-dernegi"]
      ]
    },
    {
      ad: "Kalben: Korunma Altında Yetişen Gençler ve Koruyucu Aile Derneği",
      ada: "Ekinlik Adası",
      logo: "assets/dernekler/kalben.png",
      konum: "Kalben Çocuk Köyü, Ekinlik Adası",
      tanim: "Devlet koruması altındaki çocuklar ve gençler için çalışan dernek. Ekinlik Adası'ndaki Kalben Çocuk Köyü'nde çocuklara sanat atölyeleri, spor ve doğa etkinlikleri ile psikososyal destekle dolu bir yaz kampı sunuyor.",
      calismalar: ["Kalben Çocuk Köyü yaz kampı", "Sanat atölyeleri", "Doğa yürüyüşleri", "Koruyucu ailelik", "Burs desteği"],
      en: {"tanim": "An association working for children and young people under state protection. At Kalben Children's Village on Ekinlik Island, it offers children a summer camp full of art workshops, sports, nature activities and psychosocial support.", "calismalar": ["Kalben Children's Village summer camp", "Art workshops", "Nature walks", "Foster care", "Scholarships"]},
      de: {"tanim": "Ein Verein, der sich für Kinder und Jugendliche unter staatlicher Obhut einsetzt. Im Kinderdorf Kalben auf der Insel Ekinlik bietet er Kindern ein Sommerlager mit Kunstworkshops, Sport, Naturaktivitäten und psychosozialer Unterstützung.", "calismalar": ["Sommerlager im Kinderdorf Kalben", "Kunstworkshops", "Naturwanderungen", "Pflegefamilien", "Stipendien"]},
      linkler: [
        ["Kalben Çocuk Köyü", "https://kalben.org.tr/kalben-cocuk-koyu/"],
        ["Web sitesi", "https://kalben.org.tr/"],
        ["Bağış yap", "https://kalben.org.tr/bagis-yap/"],
        ["Gönüllü ol", "https://kalben.org.tr/gonullu-ol/"],
        ["Çocuk Köyü şubesi", "https://kalben.org.tr/kalben-cocuk-koyu-sube/"]
      ]
    }
  ]
};
