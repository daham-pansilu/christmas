export type Language = 'en' | 'si';

const LANG_STORAGE_KEY = 'christmas_preferred_lang';

class LanguageStore {
	current = $state<Language>('en');
	private initialized = false;

	init() {
		if (this.initialized || typeof window === 'undefined') return;
		this.initialized = true;
		const saved = localStorage.getItem(LANG_STORAGE_KEY);
		if (saved === 'si' || saved === 'en') {
			this.current = saved;
		}
		document.documentElement.lang = this.current;
	}

	set(lang: Language) {
		this.current = lang;
		if (typeof window !== 'undefined') {
			localStorage.setItem(LANG_STORAGE_KEY, lang);
			document.documentElement.lang = lang;
		}
	}
}

export const langStore = new LanguageStore();

export const translations = {
	en: {
		brand: 'Pannipitiya Team',
		nav: {
			home: 'Home',
			gifts: 'Christmas Gifts',
			map: 'Pannipitiya Map',
			card: 'Festive Card',
			letter: 'Christmas Letter',
			review: 'Submit Review',
			menu: 'Menu',
			close: 'Close'
		},
		entry: {
			eyebrow: 'Pannipitiya Team',
			headline: 'A Little Christmas Magic Awaits...',
			cta: 'Open Your Christmas Invitation',
			cardGreeting: 'Season’s Greetings',
			cardWelcome: 'Welcome to Christmas'
		},
		hero: {
			eyebrow: 'Winter Edition · Pannipitiya Team',
			titleLine1: 'Make This Christmas',
			titleLine2: 'Unforgettable.',
			description:
				'Share your thoughts, create beautiful memories, and celebrate the magic of Christmas with our team.',
			primaryCta: 'Share Your Experience',
			secondaryCta: 'Receive Your Card',
			privacyNote: 'Private visitor feedback · Takes less than a minute',
			closedTitle: 'Submissions Closed',
			showcaseEyebrow: 'Season’s Greetings',
			showcaseQuote: 'Warm moments, shared in gratitude.'
		},
		gifts: {
			eyebrow: 'Curated Keepsakes',
			heading: 'A Little Christmas Magic',
			subtitle: 'Something special is waiting for you.',
			openLabel: 'Open Keepsake',
			closeLabel: 'Close',
			items: [
				{
					edition: 'Edition I',
					title: 'The Crimson Coffret',
					subtitle: 'Velvet & Champagne Silk',
					message:
						'May the quiet wonder of Christmas gather your loved ones close, fill your table with laughter, and leave your heart with peace that lasts well into the new year.',
					signature: 'Warmest Season’s Greetings — Pannipitiya Team'
				},
				{
					edition: 'Edition II',
					title: 'The Emerald Atelier',
					subtitle: 'Winter Pine & Satin Ribbon',
					message:
						'Thank you for being part of our story this holiday season. May every step ahead be lit by kindness, good health, and moments worth remembering.',
					signature: 'With Gratitude — Pannipitiya Team'
				},
				{
					edition: 'Edition III',
					title: 'The Ivory Heritage',
					subtitle: 'Warm Ivory & Burgundy Band',
					message:
						'True luxury lies in shared smiles and unhurried moments. Wishing you a Christmas wrapped in elegance, warmth, and timeless joy.',
					signature: 'Heartfelt Wishes — Pannipitiya Team'
				}
			]
		},
		card: {
			eyebrow: 'Bespoke Stationery',
			heading: 'A Christmas Wish, Just for You',
			subtitle: 'Enter your name and receive a little Christmas surprise from the Pannipitiya Team.',
			placeholder: 'Enter your name',
			nameRequiredError: 'Please enter your name to receive your Christmas card.',
			createCta: 'Create My Christmas Card',
			revealedEyebrow: 'Your Christmas Surprise',
			revealedHeading: 'A Personal Greeting from the Pannipitiya Team',
			cardEyebrow: 'Season’s Greetings',
			cardHeadlinePrefix: 'Merry Christmas,',
			cardBody1:
				'May this Christmas bring you happiness, peace, love, and countless beautiful moments.',
			cardBody2: 'Wishing you a wonderful festive season and a prosperous New Year.',
			cardSignOff: 'With Love,',
			downloadBtn: 'Download My Card',
			downloadingBtn: 'Preparing PNG...',
			anotherBtn: 'Create Another Card',
			downloadConfirmed: 'Your personalized Christmas card has been saved as a high-resolution PNG.'
		},
		letter: {
			eyebrow: 'A Quiet Keepsake',
			heading: 'Secret Christmas Letter',
			subtitle: 'Break the wax seal to read a message from our team.',
			envelopeLabel: 'A Special Christmas Letter',
			envelopePrompt: 'Open Your Christmas Letter',
			yearBadge: 'Christmas 2026',
			salutation: "Season's Greetings,",
			p1: 'Christmas is a beautiful reminder that the greatest gifts in life are love, kindness, happiness, and the moments we share with others.',
			p2: 'This festive season, the Pannipitiya Team sends you our warmest wishes. May your days be filled with joy, your heart with peace, and the coming year with wonderful opportunities and unforgettable memories.',
			p3: 'Thank you for being part of our Christmas celebration.',
			closingLine: 'Merry Christmas & Happy New Year!',
			warmWishes: 'With warm wishes,',
			closeBtn: 'Close Letter'
		},
		review: {
			eyebrow: 'Private Visitor Feedback',
			heading: 'Share Your Experience',
			back: 'Back',
			nameLabel: 'Your Name',
			namePlaceholder: 'Enter your full name',
			overallLabel: 'Overall Experience',
			staffLabel: 'Staff Friendliness',
			serviceLabel: 'Service Quality',
			ratingLabels: ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'],
			ratingNotes: {
				1: 'Thank you for your candor. Your feedback helps us improve.',
				2: 'We appreciate you sharing where we can elevate your visit.',
				3: 'Thank you for visiting us this holiday season.',
				4: 'We are delighted you enjoyed your festive experience.',
				5: 'Truly grateful — thank you for a memorable five-star visit.'
			} as Record<number, string>,
			messageLabel: 'Your Review',
			messagePlaceholder: 'Share your thoughts on your visit...',
			photoLabel: 'Holiday Photo',
			photoHint: '(Optional, private to our team)',
			dropPrompt: 'Drag and drop an image here, or',
			chooseFile: 'choose a file',
			fileLimit: 'JPG, PNG, or WebP up to 6 MB',
			readyUpload: 'Ready for submission',
			removePhoto: 'Remove',
			suggestionsLabel: 'Suggestions',
			suggestionsOptional: '(Optional)',
			suggestionsPlaceholder: 'Any private notes or suggestions for our team...',
			submitBtn: 'Submit Private Review',
			submittingBtn: 'Sending Review...',
			errName: 'Please enter your name.',
			errRatings: 'Please complete all three star ratings.',
			errMessage: 'Please write a short review message.',
			errInvalidFile: 'Please select a valid image file (JPG, PNG, WebP).',
			errFileSize: 'Image must be smaller than 6 MB.',
			errNetwork: 'Network error. Please check your connection and try again.',
			errFallback: 'Failed to submit review. Please try again.',
			confirmedEyebrow: 'Private Submission Confirmed',
			thankYouPrefix: 'Thank You,',
			confirmedBody:
				'Your private review has been received by our team. Thank you for taking a moment to share your Christmas experience with us.',
			gratitudeEyebrow: 'A Note of Gratitude',
			revealNoteBtn: 'Reveal Your Holiday Note',
			holidayNotePrefix:
				'May your Christmas shine with warm company, quiet peace, and memorable moments,',
			submitAnother: 'Submit Another',
			returnHome: 'Return Home'
		},
		footer: {
			left: 'Pannipitiya Team · Christmas Experience',
			rightDefault: 'Winter Edition · Crafted with Warmth',
			rightUnlocked: 'Season’s Blessing Unlocked — Wishing You Extraordinary Peace & Joy'
		},
		map: {
			eyebrow: 'Festive Route',
			titleTop: 'Christmas in',
			titleMain: 'PANNIPITIYA',
			description:
				'Celebrating the holiday season across High Level Road, Borella Road, Dharmapala Vidyalaya, and our vibrant Pannipitiya neighbourhood.',
			primaryCta: 'Replay Santa Route',
			secondaryCta: 'Explore Landmarks',
			sleighBadgeTitle: 'Santa Claus',
			sleighBadgeSub: 'Crossing High Level Rd',
			statusTitle: 'Spreading Christmas joy across Pannipitiya...',
			statusSub: 'High Level Rd (A4) · Junction · Dharmapala Vidyalaya',
			landmarks: {
				junction: 'Pannipitiya Junction',
				school: 'Dharmapala Vidyalaya',
				station: 'Pannipitiya Railway Station',
				maharagama: '← Maharagama',
				kottawa: 'Kottawa →',
				thalawathugoda: '↑ Thalawathugoda / Pelawatte'
			}
		}
	},
	si: {
		brand: 'පන්නිපිටිය කණ්ඩායම',
		nav: {
			home: 'මුල් පිටුව',
			gifts: 'නත්තල් තෑගි',
			map: 'පන්නිපිටිය සිතියම',
			card: 'නත්තල් කාඩ්පත',
			letter: 'නත්තල් ලිපිය',
			review: 'අදහස් දක්වන්න',
			menu: 'මෙනුව',
			close: 'වසන්න'
		},
		entry: {
			eyebrow: 'පන්නිපිටිය කණ්ඩායම',
			headline: 'පුංචි නත්තල් මායාවක් ඔබ වෙනුවෙන්...',
			cta: 'ඔබේ නත්තල් ආරාධනාව විවෘත කරන්න',
			cardGreeting: 'නත්තල් සුබ පැතුම්',
			cardWelcome: 'නත්තල් අත්දැකීමට සාදරයෙන් පිළිගනිමු'
		},
		hero: {
			eyebrow: 'ශීත සෘතු විශේෂාංගය · පන්නිපිටිය කණ්ඩායම',
			titleLine1: 'මේ නත්තල',
			titleLine2: 'අමතක නොවන එකක් කරන්න.',
			description:
				'ඔබේ අදහස් බෙදාගන්න, සුන්දර මතකයන් ගොඩනඟන්න, අපගේ කණ්ඩායම සමඟ නත්තලේ සතුට සමරන්න.',
			primaryCta: 'ඔබේ අත්දැකීම බෙදාගන්න',
			secondaryCta: 'ඔබේ කාඩ්පත ලබාගන්න',
			privacyNote: 'පෞද්ගලික අදහස් දැක්වීමකි · මිනිත්තුවකට අඩු කාලයක් ගතවේ',
			closedTitle: 'අදහස් භාරගැනීම අවසන්',
			showcaseEyebrow: 'නත්තල් සුබ පැතුම්',
			showcaseQuote: 'කෘතවේදීත්වයෙන් බෙදාගත් සුන්දර මොහොතවල්.'
		},
		gifts: {
			eyebrow: 'විශේෂ තිළිණ',
			heading: 'නත්තල් මායාවක්',
			subtitle: 'ඔබ වෙනුවෙන් විශේෂ පණිවිඩයක් බලා සිටී.',
			openLabel: 'තිළිණය විවෘත කරන්න',
			closeLabel: 'වසන්න',
			items: [
				{
					edition: 'පළමු තිළිණය',
					title: 'රතු වෙල්වට් තිළිණය',
					subtitle: 'උණුසුම් නත්තල් සෙනෙහස',
					message:
						'මේ නත්තලේ නිහඬ සුන්දරත්වය ඔබේ ආදරණීයයන් එකට එක් කර, සිනහවෙන් හා සාමයෙන් පිරි නව වසරක් උදා කරත්වා!',
					signature: 'උණුසුම් සුබ පැතුම් — පන්නිපිටිය කණ්ඩායම'
				},
				{
					edition: 'දෙවන තිළිණය',
					title: 'මරකත තිළිණය',
					subtitle: 'සාමය හා කරුණාව',
					message:
						'මෙම උත්සව සමයේ අප හා එක්වූ ඔබට ස්තූතියි. ඉදිරි සෑම පියවරක්ම කරුණාවෙන්, නිරෝගී සුවයෙන් හා සතුටින් ආලෝකමත් වේවා!',
					signature: 'කෘතඥතාවයෙන් — පන්නිපිටිය කණ්ඩායම'
				},
				{
					edition: 'තෙවන තිළිණය',
					title: 'ඇත්දළ උරුම තිළිණය',
					subtitle: 'සුන්දර මතකයන්',
					message:
						'සැබෑ වටිනාකම ඇත්තේ බෙදාගත් සිනහවන් සහ සුන්දර මොහොතවල් තුළයි. උණුසුම හා සදාතනික සතුට පිරි සුබ නත්තලක් වේවා!',
					signature: 'හදපිරි සුබ පැතුම් — පන්නිපිටිය කණ්ඩායම'
				}
			]
		},
		card: {
			eyebrow: 'විශේෂ සුබපැතුම් පත',
			heading: 'ඔබ වෙනුවෙන්ම නත්තල් පැතුමක්',
			subtitle: 'ඔබේ නම ඇතුළත් කර පන්නිපිටිය කණ්ඩායමෙන් පුංචි නත්තල් තිළිණයක් ලබාගන්න.',
			placeholder: 'ඔබේ නම ඇතුළත් කරන්න',
			nameRequiredError: 'කරුණාකර ඔබේ නත්තල් කාඩ්පත සැකසීමට නම ඇතුළත් කරන්න.',
			createCta: 'මගේ නත්තල් කාඩ්පත සාදන්න',
			revealedEyebrow: 'ඔබේ නත්තල් තිළිණය',
			revealedHeading: 'පන්නිපිටිය කණ්ඩායමෙන් පෞද්ගලික සුබ පැතුමක්',
			cardEyebrow: 'නත්තල් සුබ පැතුම්',
			cardHeadlinePrefix: 'සුබ නත්තලක්,',
			cardBody1:
				'මෙම නත්තල ඔබට සතුට, සාමය, ආදරය සහ සුන්දර මොහොතවල් රැසක් ගෙන එත්වා.',
			cardBody2: 'ප්‍රීතිමත් උත්සව සමයක් සහ සමෘද්ධිමත් නව වසරක් පතමු.',
			cardSignOff: 'ආදරයෙන්,',
			downloadBtn: 'කාඩ්පත බාගත කරන්න',
			downloadingBtn: 'සැකසෙමින් පවතී...',
			anotherBtn: 'තවත් කාඩ්පතක් සාදන්න',
			downloadConfirmed: 'ඔබේ නත්තල් කාඩ්පත උසස් තත්ත්වයේ PNG රූපයක් ලෙස සුරැකුණි.'
		},
		letter: {
			eyebrow: 'සදාතනික මතකයක්',
			heading: 'රහස් නත්තල් ලිපිය',
			subtitle: 'අපගේ කණ්ඩායමේ පණිවිඩය කියවීමට මුද්‍රාව බිඳින්න.',
			envelopeLabel: 'විශේෂ නත්තල් ලිපියක්',
			envelopePrompt: 'ඔබේ නත්තල් ලිපිය විවෘත කරන්න',
			yearBadge: 'නත්තල් 2026',
			salutation: 'සුබ නත්තලක් වේවා,',
			p1: 'ජීවිතයේ ශ්‍රේෂ්ඨතම තිළිණ වන්නේ ආදරය, කරුණාව, සතුට සහ අන් අය සමඟ බෙදාගන්නා සුන්දර මොහොතවල් බව නත්තල අපට සිහිපත් කරයි.',
			p2: 'මෙම උත්සව සමයේ පන්නිපිටිය කණ්ඩායම ඔබට අපගේ උණුසුම් සුබ පැතුම් එවන්නෙමු. ඔබේ දින සතුටින් ද, හදවත සාමයෙන් ද, එළඹෙන වසර අමතක නොවන මතකයන්ගෙන් ද පිරේවා.',
			p3: 'අපගේ නත්තල් සැමරුමේ කොටස්කරුවෙකු වීම පිළිබඳව ස්තූතියි.',
			closingLine: 'සුබ නත්තලක් සහ සුබ නව වසරක් වේවා!',
			warmWishes: 'උණුසුම් සුබ පැතුම් සමඟ,',
			closeBtn: 'ලිපිය වසන්න'
		},
		review: {
			eyebrow: 'පෞද්ගලික අදහස් දැක්වීම',
			heading: 'ඔබේ අත්දැකීම බෙදාගන්න',
			back: 'ආපසු',
			nameLabel: 'ඔබේ නම',
			namePlaceholder: 'ඔබේ සම්පූර්ණ නම ඇතුළත් කරන්න',
			overallLabel: 'සමස්ත අත්දැකීම',
			staffLabel: 'කාර්ය මණ්ඩල සුහදශීලීත්වය',
			serviceLabel: 'සේවා ගුණාත්මකභාවය',
			ratingLabels: ['', 'දුර්වලයි', 'සාමාන්‍යයි', 'හොඳයි', 'ඉතා හොඳයි', 'විශිෂ්ටයි'],
			ratingNotes: {
				1: 'ඔබේ අවංක අදහසට ස්තූතියි. එය අපට වැඩිදියුණු වීමට උපකාරී වේ.',
				2: 'අපගේ සේවාව තවත් උසස් කිරීමට ඔබේ අදහස් අගය කරමු.',
				3: 'මෙම උත්සව සමයේ අප වෙත පැමිණීම ගැන ස්තූතියි.',
				4: 'ඔබ අපගේ නත්තල් අත්දැකීම රසවිඳීම ගැන අපි ඉතා සතුටු වෙමු.',
				5: 'හදපිරි ස්තූතිය — අමතක නොවන තරු පහේ සංචාරයක් සඳහා!'
			} as Record<number, string>,
			messageLabel: 'ඔබේ අදහස',
			messagePlaceholder: 'ඔබේ සංචාරය පිළිබඳ අදහස් මෙහි ලියන්න...',
			photoLabel: 'නත්තල් ඡායාරූපය',
			photoHint: '(විකල්ප, කණ්ඩායමට පමණක් පෙනේ)',
			dropPrompt: 'ඡායාරූපයක් මෙතැනට ඇද දමන්න, නැතිනම්',
			chooseFile: 'ගොනුවක් තෝරන්න',
			fileLimit: 'JPG, PNG, හෝ WebP (උපරිම 6 MB)',
			readyUpload: 'යැවීමට සූදානම්',
			removePhoto: 'ඉවත් කරන්න',
			suggestionsLabel: 'යෝජනා',
			suggestionsOptional: '(විකල්ප)',
			suggestionsPlaceholder: 'අපගේ කණ්ඩායමට පෞද්ගලික යෝජනා තිබේ නම්...',
			submitBtn: 'පෞද්ගලික අදහස යවන්න',
			submittingBtn: 'යැවෙමින් පවතී...',
			errName: 'කරුණාකර ඔබේ නම ඇතුළත් කරන්න.',
			errRatings: 'කරුණාකර තරු ඇගයීම් තුනම සම්පූර්ණ කරන්න.',
			errMessage: 'කරුණාකර කෙටි අදහසක් ලියන්න.',
			errInvalidFile: 'කරුණාකර වලංගු ඡායාරූප ගොනුවක් තෝරන්න (JPG, PNG, WebP).',
			errFileSize: 'ඡායාරූපය 6 MB ට වඩා කුඩා විය යුතුය.',
			errNetwork: 'ජාල දෝෂයකි. කරුණාකර සම්බන්ධතාවය පරීක්ෂා කර නැවත උත්සාහ කරන්න.',
			errFallback: 'අදහස සුරැකීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.',
			confirmedEyebrow: 'ඔබේ අදහස තහවුරු විය',
			thankYouPrefix: 'ස්තූතියි,',
			confirmedBody:
				'ඔබේ පෞද්ගලික අදහස අපගේ කණ්ඩායම වෙත ලැබී ඇත. ඔබේ නත්තල් අත්දැකීම බෙදාගැනීම ගැන හදපිරි ස්තූතිය.',
			gratitudeEyebrow: 'කෘතවේදී සටහනක්',
			revealNoteBtn: 'ඔබේ නත්තල් සටහන විවෘත කරන්න',
			holidayNotePrefix:
				'ආදරණීය ඇසුරෙන්, නිහඬ සාමයෙන් සහ සුන්දර මතකයන්ගෙන් ඔබේ නත්තල බැබළේවා,',
			submitAnother: 'තවත් අදහසක් යවන්න',
			returnHome: 'මුල් පිටුවට'
		},
		footer: {
			left: 'පන්නිපිටිය කණ්ඩායම · නත්තල් අත්දැකීම',
			rightDefault: 'ශීත සෘතු විශේෂාංගය · සෙනෙහසින් නිමවන ලදී',
			rightUnlocked: 'නත්තල් ආශිර්වාදය විවෘත විය — සාමය හා සතුට පිරි නත්තලක් වේවා!'
		},
		map: {
			eyebrow: 'නත්තල් ගමන් මග',
			titleTop: 'සුබ නත්තලක්',
			titleMain: 'පන්නිපිටිය',
			description:
				'හයිලෙවල් පාර, බොරැල්ල පාර, ධර්මපාල විද්‍යාලය සහ අපගේ ආදරණීය පන්නිපිටිය ප්‍රදේශය පුරා නත්තල් සතුට බෙදාගනිමු.',
			primaryCta: 'නැවත ගමන බලන්න',
			secondaryCta: 'ස්ථාන පෙන්වන්න',
			sleighBadgeTitle: 'නත්තල් සීයා',
			sleighBadgeSub: 'හයිලෙවල් පාර ඔස්සේ',
			statusTitle: 'පන්නිපිටිය පුරා නත්තල් සතුට ගෙන එමින්...',
			statusSub: 'හයිලෙවල් පාර (A4) · හන්දිය · ධර්මපාල විද්‍යාලය',
			landmarks: {
				junction: 'පන්නිපිටිය හන්දිය',
				school: 'ධර්මපාල විද්‍යාලය',
				station: 'පන්නිපිටිය දුම්රිය ස්ථානය',
				maharagama: '← මහරගම',
				kottawa: 'කොට්ටාව →',
				thalawathugoda: '↑ තලවතුගොඩ / පැලවත්ත'
			}
		}
	}
} as const;
