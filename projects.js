/*
 * Add your projects here, newest first. The Projects section, its menu link
 * and its place on the map appear once there is at least one.
 *
 * Copy this, remove the slashes and fill it in:
 *
 * {
 *   title: 'Project name',
 *   summary: 'What it does and who it is for, in a sentence or two.',
 *   role: 'What you did',                      // optional
 *   year: '2026',                              // optional
 *   points: ['The problem', 'What you built', 'What happened'],   // optional
 *   tools: ['React', 'Python'],                // optional
 *   video: 'https://youtu.be/...',             // optional: YouTube link or a file such as 'media/demo.mp4'
 *   poster: 'media/demo.jpg',                  // optional: still picture for a video, or the big picture if there is no video (add posterAlt)
 *   image: { src: 'media/screen.jpg', alt: 'What the picture shows' },  // optional: fills the circle, use the logo if there is one
 *   size: 'small',                             // optional: a smaller circle with the text beside it
 *   details: [{ title: 'How it works', text: ['A paragraph'], image: { src: '...', alt: '...', width: 0, height: 0 } }],  // optional
 *   links: [{ label: 'View on GitHub', href: 'https://github.com/...' }],  // optional
 * },
 */
window.PROJECTS = [
  {
    title: 'RECAP',
    color: '#b8392a',
    size: 'medium',
    year: '2025',
    summary: 'A class project that compares satellite pictures from before and after a disaster and estimates how badly each building was damaged.',
    video: 'https://youtu.be/qiD3_BmWUoM',
    image: { src: 'media/recap/mark.svg', alt: 'RECAP logo, a letter R with one leg broken off' },
    links: [
      { label: 'View on GitHub', href: 'https://github.com/csce585-mlsystems/RECAP' },
      { label: 'See the slides', href: 'https://github.com/csce585-mlsystems/RECAP/blob/main/P2/Slides%20Milestone%20P2%20%E2%80%94%20Final%20Report%20and%20Presentation.pdf' },
    ],
    tools: ['Python', 'PyTorch', 'Streamlit', 'pydeck', 'scikit-learn'],
    details: [
      {
        title: 'Why it matters',
        text: [
          'After a hurricane, wildfire or earthquake, tens of thousands of buildings can be damaged at once. Emergency teams need to know which areas were hit hardest so they can decide where to send people, shelter and supplies.',
          'Checking buildings in person is slow and can be dangerous. Satellites can photograph the whole area, but someone still has to go through the pictures and compare them. RECAP tries to do that first pass, so people can start with the places that look worst.',
        ],
        image: { src: 'media/recap/before-after.webp', alt: 'The same place seen from above before and after a disaster. The houses in the first picture are rubble in the second.', width: 1300, height: 640 },
      },
      {
        title: 'What it does',
        text: [
          'RECAP gives each building one of four labels: no damage, minor damage, major damage or destroyed. It then colors the buildings on the satellite picture, so you can see where the damage is.',
          'I built it with Yatin Raju and Sri Satishkumar for a machine learning systems class at the University of South Carolina. I wrote most of the code for the damage model, the testing and the map in the video.',
        ],
        image: { src: 'media/recap/damage.webp', alt: 'Satellite picture of a village with the damaged buildings filled in red', width: 1024, height: 684 },
      },
      {
        title: 'How it works',
        text: [
          'The same neural network, a ResNet-34, looks at the before picture and the after picture. For each building, RECAP keeps only what falls inside that building’s outline, so nearby roads and trees matter less. It then compares the two and picks a label.',
          'The pictures, building outlines and correct labels come from a public dataset called xBD. In the video, you can choose a place on the map, see both pictures, and compare the model’s labels with the real ones.',
        ],
        image: { src: 'media/recap/how.svg', alt: 'Diagram: the before and after pictures go through the same network, each building is compared inside its outline, and one of four labels is picked', width: 640, height: 490 },
      },
      {
        title: 'How well it did',
        text: [
          'It chose the right label for 86% of about 54,000 test buildings. That number needs some context, because 77% of those buildings had no damage at all. Minor damage was the hardest to spot, and more than half of it was labeled as no damage. It also missed more than a quarter of the destroyed buildings that way.',
          'The test pictures came from the same ten disasters the model trained on, so we don’t know yet how it would do on a new one. That would be the next thing to test. For now it’s a class project, and it isn’t ready for a real emergency.',
        ],
        image: { src: 'media/recap/results.svg', alt: 'Share of buildings labeled correctly: no damage 97%, minor damage 33%, major damage 64%, destroyed 56%. Called no damage by mistake: minor 59%, major 23%, destroyed 28%.', width: 640, height: 500 },
      },
    ],
  },
  {
    title: 'Clicky',
    color: '#e9a94f',
    size: 'small',
    year: '2026',
    summary: 'A Mac helper you talk to. You hold two keys and ask, and it explains with drawings, points at what to click, or does the task.',
    video: 'media/clicky/demo.mp4',
    poster: 'media/clicky/poster.webp',
    image: { src: 'media/clicky/logo.webp', alt: 'Clicky logo' },
    links: [{ label: 'View on GitHub', href: 'https://github.com/aryananand0/clicky-notch' }],
    tools: ['Swift', 'SwiftUI', 'AppKit', 'SceneKit', 'OpenAI', 'Whisper', 'Kokoro'],
    details: [
      {
        title: 'Asking for help',
        text: [
          'If you ask how something works, Clicky draws it on a whiteboard or builds a 3D model while it talks. If you ask how to do something in an app, it looks at that app and points at each button in turn.',
          'The video uses sample questions and is sped up.',
        ],
        image: { src: 'media/clicky/walkthrough.webp', alt: 'Clicky pointing at an Add mask button and explaining what it does', width: 1400, height: 840 },
      },
      {
        title: 'At the top of the screen',
        text: [
          'Clicky stays hidden behind the notch until you need it. Resting the pointer there shows your music, your next meeting, your tasks and any files you’ve set aside.',
        ],
        image: { src: 'media/clicky/tasks.webp', alt: 'The task list under the notch, with homework due today and an essay with a reminder', width: 1400, height: 840 },
      },
      {
        title: 'How it decides what to do',
        text: [
          'Your voice is turned into text on the Mac. Simple requests, such as opening an app, are handled right there. For anything else, an OpenAI model picks one step at a time, and Clicky checks what happened before asking for the next one.',
          'The model can only choose from a fixed list of actions, and the app checks each one before carrying it out. It asks you first before pressing anything that could send, buy or delete something.',
        ],
      },
      {
        title: 'What gets sent',
        text: [
          'Your recorded voice never leaves the Mac, and Clicky doesn’t watch the screen in the background. When a question needs it, a picture of the app you’re using is sent to OpenAI along with the question.',
        ],
      },
      {
        title: 'Where the idea came from',
        text: [
          'The idea of a helper beside the pointer comes from another app called Clicky, made by Farza, and an app called Veylit inspired some of what’s at the notch. I wrote this version without using code from either one.',
          'It’s still early, and it has to be built from the code on GitHub. It needs a Mac with Apple silicon, macOS 15 or later, and a ChatGPT plan or an OpenAI key.',
        ],
      },
    ],
  },
  {
    title: 'Grain',
    color: '#d9cdb0',
    size: 'small',
    year: '2026',
    summary: 'A film camera for iPhone that runs in the browser. It shows how a picture will look on film before you take it.',
    video: 'media/grain/demo.mp4',
    poster: 'media/grain/poster.webp',
    image: { src: 'media/grain/logo.svg', alt: 'Grain logo' },
    links: [
      { label: 'Open Grain', href: 'https://grain-lime.vercel.app' },
      { label: 'View on GitHub', href: 'https://github.com/aryananand0/Grain' },
    ],
    tools: ['TypeScript', 'React', 'WebGL 2', 'Vite', 'Zustand', 'Dexie', 'Playwright'],
    details: [
      {
        title: 'Taking a picture',
        text: [
          'You pick one of 85 cameras, such as a disposable, an instant camera or an old camcorder, and the screen shows its look live. It also records video and can add itself to the Home Screen like an app.',
          'Grain keeps the original of every picture, so you can switch to another camera or change the light later.',
        ],
        image: { src: 'media/grain/screens.webp', alt: 'Three screens in Grain: the camera, the page for one camera and the editor', width: 1230, height: 800 },
      },
      {
        title: 'How a picture is made',
        text: [
          'Each camera is a set of numbers describing its lens, its film and its flaws. The phone’s graphics chip works through them in the order light would: first the lens and the glow around bright lights, then the color of the film, then the grain.',
          'The live view, saved pictures and videos all go through the same steps, so what you save matches what you saw.',
        ],
        image: { src: 'media/grain/stages.webp', alt: 'One shop front shown four times: the original, then with lens and glow, film color and grain added', width: 1400, height: 623 },
      },
      {
        title: 'Getting the colors right',
        text: [
          'I tuned some of the cameras against before and after pictures that people had published, and measured how far off the colors still were. Others are estimates, and the notes on GitHub say which are which.',
        ],
        image: { src: 'media/grain/looks.webp', alt: 'Eight photographs, each made with a different camera in Grain', width: 1400, height: 962 },
      },
      {
        title: 'Where the pictures go',
        text: [
          'Pictures are processed and stored on the phone. There is no account and no server, and it works offline after the first visit.',
          'So far I’ve tested it in browsers on a Mac and in the iPhone simulator, and testing on a real iPhone is next. The recording above uses a sample photo in place of the camera.',
        ],
      },
    ],
  },
  {
    title: 'Relay',
    color: '#8fb9b1',
    size: 'small',
    year: '2026',
    summary: 'It turns an iPhone into a trackpad, keyboard and remote for a Mac, over your own Wi-Fi.',
    image: { src: 'media/relay/logo.svg', alt: 'Relay logo' },
    poster: 'media/relay/landscape.webp',
    posterAlt: 'Relay on a sideways iPhone, with a small view of the Mac’s screen beside the trackpad',
    links: [{ label: 'View on GitHub', href: 'https://github.com/aryananand0/relay-mac' }],
    tools: ['Swift', 'JavaScript', 'HTML', 'CSS', 'WebSocket'],
    details: [
      {
        title: 'Using it',
        text: [
          'Relay is for when the Mac is plugged into a TV and the trackpad is across the room. You can move the cursor, scroll, type and control what’s playing from the phone, and a small view of the Mac’s screen shows what you’re doing.',
          'You can also point the phone at the screen to move the cursor, set a sleep timer, or send a link from the phone to the Mac.',
        ],
        image: { src: 'media/relay/phones.webp', alt: 'Three Relay screens: the trackpad with its gestures, a view of two Mac displays, and the media remote', width: 1400, height: 954 },
      },
      {
        title: 'How it connects',
        text: [
          'There is no app to install on the phone. A small program in the Mac’s menu bar serves a web page to the phone, and you add that page to the Home Screen. Touches go to the Mac, which turns them into cursor movement, scrolling and key presses.',
          'Wi-Fi doesn’t deliver every touch evenly, so Relay smooths out the timing to stop the cursor from jumping.',
        ],
      },
      {
        title: 'Keeping it safe',
        text: [
          'Anything that can control a Mac needs to be careful about who it listens to. Relay only accepts devices on the same network, and a phone has to be paired with a 12-character code first. Too many wrong guesses lock that device out for a minute.',
          'What you type, the clipboard and the screen view are encrypted between the phone and the Mac, and none of it goes through the internet.',
        ],
      },
      {
        title: 'Setting it up',
        text: [
          'It has to be built from the code on GitHub for now, and it needs a Mac with Apple silicon running macOS 14 or later. The pictures here show the real phone screens connected to a simulated Mac.',
        ],
      },
    ],
  },
  {
    title: 'Scribe',
    color: '#2f4f9e',
    size: 'small',
    year: '2026',
    summary: 'A free Mac app for editing PDFs. You click a paragraph and type, and the words change inside the file itself.',
    video: 'media/scribe/film.mp4',
    poster: 'media/scribe/poster.webp',
    image: { src: 'media/scribe/logo.webp', alt: 'Scribe logo' },
    links: [{ label: 'View on GitHub', href: 'https://github.com/aryananand0/Scribe-PDF-Editor' }],
    tools: ['Swift', 'SwiftUI', 'C', 'MuPDF', 'PDFKit', 'Vision', 'Apple Foundation Models'],
    details: [
      {
        title: 'Changing the words',
        text: [
          'Preview, the PDF app that comes with a Mac, lets you add notes on top of a page but not change the words already on it. I built Scribe to do that part.',
          'When you finish typing, Scribe removes the old letters from the page and writes the new ones in the same place, using the font, size and color that were already there. The paragraph wraps again to fit, and the rest of the page stays as it was.',
        ],
        image: { src: 'media/scribe/edit.webp', alt: 'The same paragraph before and after an edit. A number and a few words change, and the font stays the same.', width: 1400, height: 581 },
      },
      {
        title: 'When the font is missing a letter',
        text: [
          'Many PDFs only carry the letters they already use, so a new word can need a letter that isn’t in the file. Scribe then borrows it from the installed font whose letters are closest in width, and tells you before it saves the change.',
        ],
      },
      {
        title: 'Redacting',
        text: [
          'A black box drawn over text can leave the text underneath, where anyone can copy it. Scribe takes the words out of the file before it draws the box.',
        ],
        image: { src: 'media/scribe/redact.webp', alt: 'A page with a price, a name and an account number blacked out', width: 810, height: 235 },
      },
      {
        title: 'Comparing two versions',
        text: [
          'Scribe can also compare two versions of a document word by word. It lists what changed and boxes the changes on both pages.',
        ],
        image: { src: 'media/scribe/compare.webp', alt: 'Two versions of a page side by side with three changes listed', width: 850, height: 472 },
      },
      {
        title: 'How it’s built',
        text: [
          'The app is written in Swift. PDFKit shows the pages and handles notes and highlights, and a layer I wrote in C on top of MuPDF, an open-source PDF library, handles text edits, redaction and signatures.',
          'Scans are read with Apple’s Vision framework, and summaries come from the Apple Intelligence model on the Mac, so files don’t get uploaded anywhere. It needs an Apple Silicon Mac with macOS 27 or later.',
        ],
      },
    ],
  },
  {
    title: 'LectureLeaf',
    color: '#c9d3a5',
    size: 'small',
    year: '2026',
    summary: 'A Mac app that listens to a lecture and turns it into organized notes, without sending the audio anywhere.',
    image: { src: 'media/lectureleaf/logo.svg', alt: 'LectureLeaf logo' },
    poster: 'media/lectureleaf/app.webp',
    posterAlt: 'LectureLeaf showing a demo course with two lectures',
    links: [{ label: 'View on GitHub', href: 'https://github.com/aryananand0/LectureLeaf' }],
    tools: ['Swift', 'SwiftUI', 'Whisper', 'Ollama', 'Qwen', 'SQLite'],
    details: [
      {
        title: 'Taking notes',
        text: [
          'You make a course, choose a folder and press Start Lecture. The notes are saved there as an ordinary text file, with definitions, formulas and key points in their own sections. You can also give it a recording you already have.',
          'The notes shown here came from a short lecture I made up for testing. A star means that part was marked as important, which you can do with a keyboard shortcut during the lecture.',
        ],
        image: { src: 'media/lectureleaf/notes.webp', alt: 'Part of the notes LectureLeaf wrote about cache memory, with main points, definitions and a formula', width: 1200, height: 958 },
      },
      {
        title: 'From speech to notes',
        text: [
          'The app cuts the sound into pieces of up to 20 seconds, trying to end each one at a pause. Whisper turns each piece into text, and a small language model running on the same Mac picks out what belongs in the notes.',
          'The model doesn’t write the file itself. It suggests small changes, such as adding a definition to a topic, and the app checks each one and drops repeats or anything that doesn’t fit.',
        ],
      },
      {
        title: 'What the professor stressed',
        text: [
          'In testing, the model sometimes said a professor had stressed something when they hadn’t. So the app now looks for phrases like “this will be on the exam” in the transcript, and only labels a point that way when it finds one.',
          'It can’t tell who is speaking, so a student’s comment can still end up in the notes as if the professor said it.',
        ],
      },
      {
        title: 'Privacy and setup',
        text: [
          'Each piece of live audio is deleted once it has been turned into text, and the recording is never kept. After the first setup it works offline.',
          'There isn’t a ready-made download yet, so for now it has to be built from the code on GitHub. It needs macOS 14 or later.',
        ],
        image: { src: 'media/lectureleaf/setup.webp', alt: 'The setup screen, which checks that the speech and note models are ready', width: 1120, height: 1040 },
      },
    ],
  },
];
