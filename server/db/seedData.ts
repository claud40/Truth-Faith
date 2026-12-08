export const DEFAULT_SEED_CATEGORIES: string[] = [
  'Bible Studies',
  'Biblical Teachings',
  'Christian Articles',
  'Prophecy',
  'Christian Living',
  'History of Christianity',
  'Christian Apologetics',
  'Questions and Answers',
  'Sermons and Messages',
  'Devotionals',
  'Testimonies',
  'News and Announcements',
];

export const DEFAULT_SERVER_SETTINGS = {
  appearance: {
    themeMode: 'light',
    fontSize: 'md',
    readingComfort: 'standard',
  },
  language: {
    preferredLanguage: 'en',
  },
  notifications: {
    allEnabled: true,
    communityInteractions: true,
    commentsAndReplies: true,
    reactions: true,
    newFollowers: true,
    newBibleStudyMaterials: true,
    platformAnnouncements: true,
  },
  reading: {
    defaultBibleTextSize: 'md',
    lineSpacing: 'comfortable',
    readingTheme: 'classic-ivory',
    preferredTranslationId: 'kjv',
    defaultDistractionFree: false,
    rememberLastPosition: true,
  },
  privacy: {
    profileVisibility: 'Members Only',
    activityVisibility: 'Community Members',
    allowFollowers: 'Everyone',
    showPersonalInfo: true,
    savedContentVisibility: 'Private',
  },
  accessibility: {
    highContrast: false,
    reducedMotion: false,
    clearFocusIndicators: false,
    screenReaderHints: true,
  },
};

export const SEED_ARTICLES = [
  {
    id: 'walking-through-psalm-23',
    title: 'The Shepherd Who Restores the Soul',
    subtitle: 'A close reading of Psalm 23 in its ancient Near Eastern setting',
    category: 'Bible Studies',
    tags: ['Psalms', 'Shepherd', 'Trust', 'Old Testament'],
    authorId: 'sample-author-1',
    author: 'Sample Contributor · Old Testament Study',
    authorRole: 'Demonstration Article',
    readTime: '7 min read',
    scriptureReference: 'Psalm 23:1–6',
    publishedDate: 'December 2026',
    publishedAt: '2026-12-02',
    status: 'Published',
    featured: true,
    popularSample: true,
    imageSrc: '/src/assets/images/explore_scripture_scroll_1796748132426.jpg',
    imageAlt:
      'Open study Bible and handwritten notes on a stone table beside morning window light.',
    imageCaption:
      'Fig. 1 — Study notes tracing the shepherd imagery across the Psalms.',
    summary:
      'When David speaks of green pastures and still waters, he is describing not luxury, but daily provision in a dry land. This study traces every image in Psalm 23 back to the character of God.',
    richContent: `Few passages in Scripture are as familiar—or as quietly radical—as the twenty-third Psalm. Spoken aloud across centuries in times of celebration and sorrow alike, its six verses offer a portrait of God not as a distant ruler, but as an attentive shepherd who knows the terrain and stays close to his flock.

## Daily Provision in a Dry Land

In the Judean wilderness, green pastures were rarely lush meadows; they were seasonal tufts of grass found along dry hillsides after morning mist. The shepherd’s task was to lead the sheep to just enough sustenance for that day, teaching trust rather than surplus.

> The Lord is my shepherd; I shall not want. He makes me lie down in green pastures. He leads me beside still waters. — Psalm 23:1–2

Similarly, the phrase **still waters** points to calm pools sheltered from rushing flash floods. Sheep will not drink from turbulent streams. God’s guidance restores the soul by bringing weary hearts into quietness where his voice can be heard clearly.

## Presence in the Valley

Even when the path winds through *the valley of the shadow of death*, the psalmist shifts from speaking about God ("He leads me") to speaking directly to God ("You are with me"). In moments of trial, theology becomes personal presence.

- Observe the shift in pronouns between verses 3 and 4.
- Notice how *goodness and mercy* follow the believer as active companions.
- Compare David’s portrait with Jesus’ teaching in John 10:11–18.`,
    reflectionPrompts: [
      'Where in your current season do you feel hurried, and what would it look like to rest beside "still waters" this week?',
      'Notice the shift from "He" in verses 1–3 to "You" in verse 4. How have difficult seasons deepened your prayer life?',
      'Read John 10:11–18 alongside Psalm 23 and note how Jesus fulfills the promise of the Good Shepherd.',
    ],
    comments: [
      {
        id: 'art-comment-1',
        authorName: 'Sample Reader',
        authorRole: 'Demonstration Comment',
        createdAtLabel: 'Sample Note',
        body: 'Thinking about "green pastures" as daily desert provision rather than endless abundance gives verse 1 a whole new depth.',
        isDemoSample: true,
      },
    ],
  },
  {
    id: 'morning-mercies-and-quiet-faithfulness',
    title: 'Morning Mercies and Quiet Faithfulness',
    subtitle: 'Practicing unhurried devotion in an age of constant noise',
    category: 'Devotionals',
    tags: ['Prayer', 'Lamentations', 'Daily Rhythm', 'Mercy'],
    authorId: 'sample-author-2',
    author: 'Sample Contributor · Pastoral Reflection',
    authorRole: 'Demonstration Article',
    readTime: '5 min read',
    scriptureReference: 'Lamentations 3:22–24',
    publishedDate: 'December 2026',
    publishedAt: '2026-12-01',
    status: 'Published',
    popularSample: true,
    imageSrc: '/src/assets/images/explore_morning_devotional_1796748133341.jpg',
    imageAlt:
      'Golden sunrise breaking over misty hills with a quiet stone path leading to a countryside chapel.',
    imageCaption:
      'Fig. 2 — Dawn light over rural hills, a quiet call to morning prayer.',
    summary:
      'Faithfulness rarely arrives in dramatic leaps. More often, it is shaped in quiet morning minutes spent listening to Scripture before the demands of the day begin.',
    richContent: `Jeremiah’s famous confession—*the steadfast love of the Lord never ceases; his mercies never come to an end; they are new every morning*—was not written from a place of ease. It sits at the center of Lamentations, surrounded by grief over a fallen city.

## Hope Anchored in Covenant Faithfulness

That context matters deeply for ordinary believers. Christian hope is not brittle optimism that ignores sorrow; it is the conviction that God’s covenant mercy outlasts every morning’s uncertainty.

> Great is your faithfulness. "The Lord is my portion," says my soul, "therefore I will hope in him." — Lamentations 3:23–24

## Practical Morning Habits

Beginning the day with ten quiet minutes in a single chapter of the Gospels or Psalms anchors our attention before notifications, headlines, and worries compete for our loyalty.

1. Read one short passage slowly twice.
2. Note a single promise or attribute of God.
3. Pray honestly for the people you will meet today.`,
    reflectionPrompts: [
      'What simple rhythm can help you dedicate the first ten minutes of your morning to Scripture and prayer?',
      'Recall a moment when God’s mercy met you in an ordinary or unexpected way.',
    ],
    comments: [],
  },
  {
    id: 'learning-scripture-in-community',
    title: 'Reading Scripture Together as One Body',
    subtitle:
      'Why Christian learning flourishes around open tables and shared questions',
    category: 'Christian Living',
    tags: ['Community', 'Fellowship', 'Acts', 'Discipleship'],
    authorId: 'sample-author-3',
    author: 'Sample Contributor · Community & Discipleship',
    authorRole: 'Demonstration Article',
    readTime: '6 min read',
    scriptureReference: 'Acts 2:42–47',
    publishedDate: 'November 2026',
    publishedAt: '2026-11-22',
    status: 'Published',
    popularSample: true,
    imageSrc: '/src/assets/images/explore_community_gathering_1796748134220.jpg',
    imageAlt:
      'Small group of believers gathered around an oak table with open Bibles and study journals.',
    imageCaption:
      'Fig. 3 — Shared study helps believers see angles of truth they might miss alone.',
    summary:
      'From the earliest gatherings in Jerusalem to neighborhood study tables today, Christian growth has always been personal without ever being solitary.',
    richContent: `Luke’s summary of the early church in Acts 2 highlights four steady practices: devotion to the apostles’ teaching, fellowship, the breaking of bread, and prayer. Notice that learning and community are woven together from the very beginning.

## Why We Need One Another’s Perspective

When we read Scripture entirely on our own, we naturally gravitate toward familiar verses and overlook passages that challenge our blind spots. Studying alongside fellow believers of different ages and backgrounds widens our understanding and keeps our interpretation humble.

- Listen patiently before responding to a difficult question.
- Keep the text of Scripture open on the table as the shared guide.
- Pray for one another’s ordinary week, not only abstract topics.

Healthy study groups do not require every member to be a scholar. They simply require honesty, curiosity, patience with questions, and a shared desire to follow Christ in everyday work and family life.`,
    reflectionPrompts: [
      'Who in your life could you invite to read a short Gospel or Epistle together over the next month?',
      'How can we listen more charitably when fellow Christians bring different life experiences to a passage?',
    ],
    comments: [],
  },
  {
    id: 'grace-and-truth-in-john-1',
    title: 'Full of Grace and Truth: Understanding John 1',
    subtitle:
      'How the prologue of John frames the identity and mission of Jesus',
    category: 'Biblical Teachings',
    tags: ['Gospel of John', 'Christology', 'Grace', 'Incarnation'],
    authorId: 'sample-author-4',
    author: 'Sample Contributor · New Testament Teaching',
    authorRole: 'Demonstration Article',
    readTime: '9 min read',
    scriptureReference: 'John 1:1–18',
    publishedDate: 'November 2026',
    publishedAt: '2026-11-12',
    status: 'Published',
    summary:
      'Why does John begin his Gospel with Genesis echoes and call Jesus "the Word"? A clear guide to the opening eighteen verses of John’s Gospel and why grace and truth belong together.',
    richContent: `Before recording a single miracle or parable, John steps back to eternity past: *In the beginning was the Word, and the Word was with God, and the Word was God.* By echoing Genesis 1:1, John signals that the coming of Jesus is nothing less than new creation.

## God Tabernacling Among Humanity

In verse 14, the Word becomes flesh and **dwelt among us**—literally, pitched his tent among us, recalling the wilderness tabernacle where God’s glory met Israel. In Jesus, God does not merely send a message from afar; he steps into human history.

## Why Grace and Truth Belong Together

John summarizes the character of this incarnate Word in a striking pair: *full of grace and truth*. Truth without grace can harden into harshness; grace without truth drifts into sentimentality. In Christ, steady moral clarity and overflowing mercy meet without compromise.`,
    reflectionPrompts: [
      'Why do you think John paired "grace" and "truth" together rather than emphasizing one over the other?',
      'How does seeing Jesus as the eternal Word reshape how you read the Old Testament?',
    ],
    comments: [],
  },
  {
    id: 'early-church-and-scripture-preservation',
    title: 'How the Early Church Guarded and Shared the Scriptures',
    subtitle:
      'An introduction to manuscripts, faithful translation, and historical witness',
    category: 'History of Christianity',
    tags: ['Church History', 'Manuscripts', 'Apologetics', 'Canon'],
    authorId: 'sample-author-5',
    author: 'Sample Contributor · Church History',
    authorRole: 'Demonstration Article',
    readTime: '8 min read',
    scriptureReference: 'Luke 1:1–4',
    publishedDate: 'October 2026',
    publishedAt: '2026-10-18',
    status: 'Published',
    imageSrc: '/src/assets/images/about_fellowship_study_1796748133726.jpg',
    imageAlt:
      'Sunlit theological library with oak bookshelves and open study journals.',
    imageCaption:
      'Fig. 4 — Centuries of careful copying and scholarship preserve the biblical text.',
    summary:
      'Long before printing presses existed, early congregations copied, read aloud, and shared apostolic letters across the Mediterranean world with remarkable care.',
    richContent: `When Luke opened his Gospel, he addressed Theophilus so that he might have certainty concerning the things he had been taught. From the earliest decades of the church, Christian faith was rooted in public eyewitness testimony and carefully preserved writings.

## Public Reading Across Congregations

Apostolic letters such as Colossians and 1 Thessalonians were written to be read aloud to entire congregations and circulated to neighboring cities (Colossians 4:16). Because multiple communities held copies simultaneously, the texts could not easily be altered in secret.

## Why Manuscript Evidence Encourages Confidence

Compared with other ancient works, the New Testament is supported by an extraordinary wealth of early Greek manuscripts, ancient translations, and quotations by early Christian teachers—allowing modern translators to verify the text with clarity and honesty.`,
    reflectionPrompts: [
      'Why does understanding the historical transmission of Scripture strengthen confidence in what we read today?',
      'Read Luke 1:1–4 and notice how Luke describes his research process.',
    ],
    comments: [],
  },
  {
    id: 'understanding-biblical-prophecy-with-humility',
    title: 'Reading Biblical Prophecy with Hope and Humility',
    subtitle:
      'Keeping Christ at the center when studying Isaiah, Daniel, and Revelation',
    category: 'Prophecy',
    tags: ['Prophecy', 'Isaiah', 'Hope', 'Hermeneutics'],
    authorId: 'sample-author-6',
    author: 'Sample Contributor · Biblical Interpretation',
    authorRole: 'Demonstration Article',
    readTime: '7 min read',
    scriptureReference: 'Revelation 19:10',
    publishedDate: 'October 2026',
    publishedAt: '2026-10-05',
    status: 'Published',
    summary:
      'Biblical prophecy was never given to satisfy idle curiosity or feed fear; it calls God’s people to faithfulness, endurance, and steady hope in Christ’s promised renewal.',
    richContent: `In both the Old and New Testaments, prophets spoke primarily to call God’s people back to covenant faithfulness in their own moment, while pointing forward to the coming Messiah and the renewal of all creation.

## Christ as the Key to Prophecy

Revelation 19:10 reminds readers that *the testimony of Jesus is the spirit of prophecy*. Whenever we study prophetic passages in Isaiah, Micah, or Revelation, our central question should be: how does this passage reveal the holiness, justice, and redeeming love of God in Christ?

## Three Guardrails for Careful Study

1. Read prophetic imagery in light of how Old Testament prophets used symbols.
2. Distinguish clearly between core Christian hope (Christ’s return and new creation) and secondary timeline debates.
3. Let prophecy produce practical holiness, compassion, and patient endurance today.`,
    reflectionPrompts: [
      'How can studying prophecy encourage calm faithfulness rather than anxiety?',
      'Look up Isaiah 53 and trace how the New Testament applies its promises to Jesus.',
    ],
    comments: [],
  },
  {
    id: 'pending-submission-qa-faith-and-doubt',
    title: 'Can Genuine Faith Coexist with Honest Questions?',
    subtitle: 'Looking at Thomas, John the Baptist, and the father in Mark 9',
    category: 'Questions and Answers',
    tags: ['Doubt', 'Questions', 'Mark 9', 'Assurance'],
    authorId: 'sample-contributor-external',
    author: 'Sample Contributor · Pastoral Q&A',
    authorRole: 'Submitted for Editorial Review',
    readTime: '5 min read',
    scriptureReference: 'Mark 9:24',
    publishedDate: 'Pending Review',
    publishedAt: '2026-12-07',
    status: 'Pending Review',
    imageSrc: '/src/assets/images/hero_sanctuary_light_1796748131977.jpg',
    imageAlt: 'Open Bible resting in morning sanctuary light.',
    summary:
      'Scripture never shames sincere seekers who wrestle with unanswered questions. Across the Gospels, Jesus meets honest doubt with patience and invitation.',
    richContent: `When a desperate father cried out to Jesus in Mark 9:24—*"I believe; help my unbelief!"*—Jesus did not turn him away until his faith became flawless. He answered his prayer and strengthened his trust.

## Faith Is Defined by Its Object

Saving faith is not the absence of every question; it is bringing our questions to Christ rather than walking away from him.`,
    reflectionPrompts: [
      'How does Jesus respond to Thomas in John 20:24–29?',
    ],
    comments: [],
  },
];

export const SEED_COMMUNITY_POSTS = [
  {
    id: 'demo-post-1',
    category: 'Bible Questions',
    postType: 'Biblical Question',
    authorId: 'sample-member-1',
    authorName: 'Sample Member · Study Facilitator',
    authorRole: 'Sample Profile · Small Group Host',
    createdAtLabel: 'Sample Post · December 2026',
    title:
      'How do you explain "grace and truth" in John 1:14 to someone new to the Bible?',
    body: 'In our introductory study of John 1, a participant asked why John specifically pairs "grace" and "truth" together. We would love to gather clear everyday illustrations that help seekers understand how Jesus embodies both without contradiction.',
    bibleVerseReference: 'John 1:14',
    bibleVerseText:
      'And the Word became flesh and dwelt among us, and we have seen his glory, glory as of the only Son from the Father, full of grace and truth.',
    linkedArticleId: 'grace-and-truth-in-john-1',
    linkedArticleTitle: 'Full of Grace and Truth: Understanding John 1',
    userReaction: null,
    reactionCounts: { Like: 0, Love: 0, Insightful: 0, Amen: 0 },
    isDemoSample: true,
    comments: [
      {
        id: 'demo-comment-1',
        authorId: 'sample-member-4',
        authorName: 'Sample Member · New Believer Guide',
        authorRole: 'Demonstration Comment',
        createdAtLabel: 'Example Comment',
        body: 'One helpful picture is a caring physician: truth diagnoses clearly without hiding what is wrong, while grace stays patiently beside the person to bring healing.',
        userReaction: null,
        reactionCounts: { Like: 0, Love: 0, Insightful: 0, Amen: 0 },
        replies: [
          {
            id: 'demo-reply-1',
            authorId: 'sample-member-1',
            authorName: 'Sample Member · Study Facilitator',
            authorRole: 'Demonstration Reply',
            createdAtLabel: 'Example Reply',
            body: 'That illustration makes the balance immediately clear—thank you for sharing it.',
            userReaction: null,
            reactionCounts: { Like: 0, Love: 0, Insightful: 0, Amen: 0 },
            replies: [],
            isDemoSample: true,
          },
        ],
        isDemoSample: true,
      },
    ],
  },
  {
    id: 'demo-post-2',
    category: 'Bible Study',
    postType: 'Bible Verse',
    authorId: 'sample-member-2',
    authorName: 'Sample Member · Curriculum Reader',
    authorRole: 'Sample Profile · Psalms & Prayer',
    createdAtLabel: 'Sample Post · December 2026',
    title: 'Reading Psalm 23 slowly: noticing the shift from "He" to "You"',
    body: 'Many of us have heard Psalm 23 from memory since childhood. Reading it slowly in a fresh translation—or alongside John 10—often brings hidden details to the surface, especially how verse 4 turns directly to prayer.',
    bibleVerseReference: 'Psalm 23:4',
    bibleVerseText:
      'Even though I walk through the valley of the shadow of death, I will fear no evil, for you are with me; your rod and your staff, they comfort me.',
    imageSrc: '/src/assets/images/explore_scripture_scroll_1796748132426.jpg',
    imageAlt: 'Open study Bible and handwritten notes on a stone desk.',
    linkedArticleId: 'walking-through-psalm-23',
    linkedArticleTitle: 'The Shepherd Who Restores the Soul',
    userReaction: null,
    reactionCounts: { Like: 0, Love: 0, Insightful: 0, Amen: 0 },
    isDemoSample: true,
    comments: [],
  },
  {
    id: 'demo-post-3',
    category: 'Testimonies',
    postType: 'Testimony',
    authorId: 'sample-member-3',
    authorName: 'Sample Member · History Enthusiast',
    authorRole: 'Sample Profile · Church History',
    createdAtLabel: 'Sample Post · November 2026',
    title:
      'How reading the Gospels with a local table renewed my love for Scripture',
    body: 'This demonstration testimony shows how members can share honest encouragement about what God has been teaching them through shared Bible reading, hospitality, and patience during busy seasons.',
    bibleVerseReference: 'Acts 2:42',
    imageSrc: '/src/assets/images/explore_community_gathering_1796748134220.jpg',
    imageAlt: 'Small group gathered around an oak table with open Bibles.',
    userReaction: null,
    reactionCounts: { Like: 0, Love: 0, Insightful: 0, Amen: 0 },
    isDemoSample: true,
    comments: [],
  },
  {
    id: 'demo-post-4',
    category: 'Prayer and Encouragement',
    postType: 'Discussion',
    authorId: 'sample-member-2',
    authorName: 'Sample Member · Curriculum Reader',
    authorRole: 'Sample Profile · Psalms & Prayer',
    createdAtLabel: 'Sample Post · November 2026',
    title: 'Building a calm 10-minute morning reading rhythm',
    body: 'Starting the morning with one short Psalm before opening headlines or messages helps anchor our day in gratitude and prayer. Feel free to share a verse that has encouraged you this week.',
    bibleVerseReference: 'Lamentations 3:22–23',
    userReaction: null,
    reactionCounts: { Like: 0, Love: 0, Insightful: 0, Amen: 0 },
    isDemoSample: true,
    comments: [],
  },
];
