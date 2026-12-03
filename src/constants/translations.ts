import type { Language } from "@/lib/i18n";
import { MAX_UPLOAD_MB } from "@/constants/upload";

type TranslationPair = Record<Language, string>;

function createTranslation(en: string, sr: string): TranslationPair {
  return { English: en, Serbian: sr };
}

export const translations = {
  meta: {
    title: createTranslation(
      "Charm by Mirjana | Professional Nail Artist in Bijeljina",
      "Charm by Mirjana | Profesionalna umjetnica nokta u Bijeljini",
    ),
    description: createTranslation(
      "Charm by Mirjana — professional nail artist in Bijeljina, Bosnia & Herzegovina, specialising in nail art, gel nails and manicure. Book your appointment today.",
      "Charm by Mirjana — profesionalna umjetnica nokta iz Bijeljine, specijalizovana za nail art, gel nokte i manikir. Zakažite svoj termin već danas.",
    ),
  },

  navbar: {
    about:   createTranslation("About",   "O nama"),
    pricing: createTranslation("Pricing", "Cjenovnik"),
    gallery: createTranslation("Gallery", "Galerija"),
    contact: createTranslation("Contact", "Kontakt"),
    mainNavigation: createTranslation("Main navigation", "Glavna navigacija"),
    openMenu: createTranslation("Open menu", "Otvori meni"),
    closeMenu: createTranslation("Close menu", "Zatvori meni"),
  },

  scrollToTop: {
    label: createTranslation("Scroll to top", "Nazad na vrh"),
  },

  hero: {
    subtitle: createTranslation("Professional Nail Artist", "Profesionalna umjetnica nokta"),
    pauseVideo: createTranslation("Pause background video", "Zaustavi video u pozadini"),
    playVideo: createTranslation("Play background video", "Pokreni video u pozadini"),
  },

  about: {
    heading: createTranslation("About", "O nama"),
    para1Prefix: createTranslation(
      "Hi, I am Mirjana — a nail artist based in Bijeljina, Bosnia & Herzegovina. Nail art has always been a passion of mine, and I love using my creativity to bring each client's vision to life. With over four years of professional experience and a formally recognised qualification, I am committed to delivering the highest standard of work — as you can see in ",
      "Zdravo, ja sam Mirjana — umjetnica nokta iz Bijeljine, Bosna i Hercegovina. Uljepšavanje nokta oduvijek je bila moja strast, i volim koristiti svoju kreativnost kako bih oživjela viziju svakog klijenta. Sa više od četiri godine profesionalnog iskustva i formalno priznatom kvalifikacijom, posvećena sam pružanju najvišeg standarda rada — kao što možete vidjeti u ",
    ),
    para1LinkText: createTranslation("my certificate", "mom sertifikatu"),
    para2: createTranslation(
      "When I am not at the nail table, I am a proud mum to two beautiful girls. Family is everything to me, and I love nothing more than being there for them and taking care of the people I hold dear. That same warmth and attention carries into everything I do — I treat every client's nails as if they were my own.",
      "Kada nisam za stolom za nokte, ponosna sam mama dviju prelijepih djevojčica. Porodica mi je sve, i ništa me ne usrećuje više nego biti tu za njih i brinuti se o ljudima koji su mi dragi. Ta ista toplina i pažnja prenose se na sve što radim — prema noktima svakog klijenta odnosim se kao prema svojim vlastitim.",
    ),
    para3: createTranslation(
      "Whether you are after a clean, classic look or something bold and creative, every set of nails tells a story. I take the time to understand what each client wants and put my heart into making it happen — because you deserve to leave feeling your best.",
      "Bilo da želite čist, klasičan izgled ili nešto smjelo i kreativno, svaki set nokta priča svoju priču. Uzimam si vremena da razumijem šta svaki klijent želi i ulažem srce u to da se to i ostvari — jer zaslužujete otići osjećajući se najbolje.",
    ),
    closeLabel: createTranslation("Close", "Zatvori"),
    certAlt:    createTranslation("Professional Nail Technology Certificate", "Sertifikat profesionalne tehnologije nokta"),
  },

  pricing: {
    heading:  createTranslation("Pricing", "Cjenovnik"),
    category: createTranslation("Manicure", "Manikir"),
    services: [
      { name: createTranslation("Gel polish", "Trajni lak"), price: 15 },
      { name: createTranslation("Rubber base on natural nails", "Ojačavanje noktiju rubber bazom"), price: 20 },
      { name: createTranslation("Gel on natural nails", "Ojačavanje noktiju gelom"), price: 25 },
      { name: createTranslation("Nail extensions", "Izlivanje noktiju"), price: 35 },
      { name: createTranslation("Fill-ins", "Korekcija"), price: 25 },
      { name: createTranslation("Nail art", "Nail art"), price: 5 },
    ],
    imageSrcLarge: createTranslation("/pricing.jpg",       "/pricing-serbian.jpg"),
    imageSrcSmall: createTranslation("/pricing-small.png", "/pricing-serbian-small.png"),
  },

  gallery: {
    heading:       createTranslation("Gallery", "Galerija"),
    loadError:     createTranslation("Failed to load photos. Please refresh the page.", "Greška pri učitavanju fotografija. Osvježite stranicu."),
    empty:         createTranslation("No photos yet.", "Još nema fotografija."),
    openPhotoLabel: createTranslation("Open photo", "Otvori fotografiju"),
    photoPosition: createTranslation("{position} of {total}", "{position} od {total}"),
    photoAlt:      createTranslation("Charm nail art", "Charm umjetnost nokta"),
    instagramText: createTranslation("Check out my Instagram to see more", "Pogledajte moj Instagram za više"),
    closeLabel:    createTranslation("Close", "Zatvori"),
  },

  contact: {
    heading: createTranslation("Contact", "Kontakt"),
  },

  footer: {
    copyright:      createTranslation("© 2026 Charm. All rights reserved.", "© 2026 Charm. Sva prava zadržana."),
    privacyLink:    createTranslation("Privacy & Cookie Notice", "Obavještenje o privatnosti i kolačićima"),
    privacyHeading: createTranslation("Privacy & Cookie Notice", "Obavještenje o privatnosti i kolačićima"),
    privacyBody:    createTranslation(
      "This website uses one cookie (language) to remember whether you prefer English or Serbian. It does not track you or identify you personally.\n\nWhen you contact us via WhatsApp, your message and number are handled by WhatsApp (Meta Platforms). The Instagram links open Instagram (also Meta Platforms), which only receives your data once you click through. Please refer to Meta's privacy policy for details.\n\nWe don't collect personal data ourselves. This website is hosted on Vercel, gallery images are stored on Vercel Blob, and the videos on the home page are hosted on Cloudinary. These providers process technical data such as your IP address to deliver the site.",
      "Ova web stranica koristi jedan kolačić (language) kako bi zapamtila da li preferirate engleski ili srpski jezik. Ovaj kolačić vas ne prati niti vas lično identifikuje.\n\nKada nas kontaktirate putem WhatsAppa, vašu poruku i broj obrađuje WhatsApp (Meta Platforms). Linkovi ka Instagramu otvaraju Instagram (takođe Meta Platforms), koji prima vaše podatke tek kada kliknete na link. Za detalje pogledajte Metinu politiku privatnosti.\n\nMi sami ne prikupljamo lične podatke. Web stranica je hostovana na Vercel-u, fotografije galerije se čuvaju na Vercel Blob-u, a video snimci na početnoj stranici su hostovani na Cloudinary-ju. Ovi provajderi obrađuju tehničke podatke, kao što je vaša IP adresa, kako bi vam prikazali stranicu.",
    ),
    privacyClose:   createTranslation("Close", "Zatvori"),
  },

  languageToggle: {
    currentlyIn:     createTranslation("Currently in", "Trenutno na"),
    currentLanguage: createTranslation("English", "Srpskom"),
    button:          createTranslation("Language", "Jezik"),
  },

  admin: {
    heading:                createTranslation("Gallery Manager", "Upravitelj galerijom"),
    upload:                 createTranslation("Upload", "Dodaj"),
    uploading:              createTranslation("Uploading...", "Učitavanje..."),
    logout:                 createTranslation("Log out", "Odjava"),
    loadError:              createTranslation("Failed to load photos. Please refresh the page.", "Greška pri učitavanju fotografija. Osvježite stranicu."),
    uploadSuccess:          createTranslation("Photo uploaded successfully.", "Fotografija je uspješno dodana."),
    uploadError:            createTranslation("Upload failed. Please try again.", "Došlo je do greške. Pokušajte ponovo."),
    uploadErrorDuplicate:   createTranslation("A photo with that name already exists. Rename the file and try again.", "Fotografija s tim imenom već postoji. Preimenujte fajl i pokušajte ponovo."),
    uploadErrorInvalidFile: createTranslation("Invalid file type. Only JPEG, PNG and WebP are allowed.", "Nevažeći tip fajla. Dozvoljeni su samo JPEG, PNG i WebP."),
    uploadErrorFileTooLarge: createTranslation(`File too large. Maximum size is ${MAX_UPLOAD_MB}MB.`, `Fajl je prevelik. Maksimalna veličina je ${MAX_UPLOAD_MB}MB.`),
    deleteSuccess:          createTranslation("Photo deleted successfully.", "Fotografija je uspješno obrisana."),
    deleteError:            createTranslation("Something went wrong. Please try again.", "Nešto je pošlo po krivu. Pokušajte ponovo."),
    empty:                  createTranslation("No photos yet.", "Još nema fotografija."),
    deletePhotoLabel:       createTranslation("Delete photo", "Obriši fotografiju"),
    replacePhotoLabel:      createTranslation("Replace photo", "Zamijeni fotografiju"),
    replaceSuccess:         createTranslation("Photo replaced successfully.", "Fotografija je uspješno zamijenjena."),
    replaceError:           createTranslation("Replace failed. Please try again.", "Zamjena nije uspjela. Pokušajte ponovo."),
    confirmDelete:          createTranslation("Delete this photo?", "Obrisati ovu fotografiju?"),
    logoutError:            createTranslation("Log out failed. Please try again.", "Odjava nije uspjela. Pokušajte ponovo."),
    cancel:                 createTranslation("Cancel", "Odustani"),
    delete:                 createTranslation("Delete", "Obriši"),
  },

  notFound: {
    code:    createTranslation("404", "404"),
    heading: createTranslation("Page Not Found", "Stranica nije pronađena"),
    text:    createTranslation("This page doesn't exist — but great nails do.", "Ova stranica ne postoji — ali lijepi nokti postoje."),
    button:  createTranslation("Back to Home", "Nazad na početnu"),
  },

  adminLogin: {
    heading:             createTranslation("Admin", "Administrator"),
    passwordPlaceholder: createTranslation("Password", "Lozinka"),
    errorWrongPassword:  createTranslation("Incorrect password.", "Netačna lozinka."),
    errorServer:         createTranslation("Server error. Please contact the administrator.", "Greška na serveru. Kontaktirajte administratora."),
    errorTooManyAttempts: createTranslation("Too many attempts. Please wait a minute and try again.", "Previše pokušaja. Sačekajte minut i pokušajte ponovo."),
    errorNoConnection:   createTranslation("No connection. Check your internet and try again.", "Nema veze. Provjerite internet i pokušajte ponovo."),
    errorGeneric:        createTranslation("Something went wrong. Please try again.", "Nešto je pošlo po krivu. Pokušajte ponovo."),
    submit:              createTranslation("Log in", "Prijava"),
    submitting:          createTranslation("Logging in...", "Prijava..."),
  },
};
