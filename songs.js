// 팝송 데이터
const songs = [
    {
        id: 1,
        title: "Shape of You",
        artist: "Ed Sheeran",
        albumCover: "https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96",
        // public/audio 폴더에 wav 파일을 넣고 경로를 설정하세요
        audioSrc: "/public/audio/test.wav", // wav 파일 경로
        lyrics: `The club isn't the best place to find a lover
So the bar is where I go
Me and my friends at the table doing shots
Drinking fast and then we talk slow
And you come over and start up a conversation with just me
And trust me I'll give it a chance now
Take my hand, stop, put Van the Man on the jukebox
And then we start to dance, and now I'm singing like

Girl, you know I want your love
Your love was handmade for somebody like me
Come on now, follow my lead
I may be crazy, don't mind me
Say, boy, let's not talk too much
Grab on my waist and put that body on me
Come on now, follow my lead
Come, come on now, follow my lead

I'm in love with the shape of you
We push and pull like a magnet do
Although my heart is falling too
I'm in love with your body
And last night you were in my room
And now my bedsheets smell like you
Every day discovering something brand new
I'm in love with your body

Oh—I—oh—I—oh—I—oh—I
I'm in love with your body
Oh—I—oh—I—oh—I—oh—I
I'm in love with your body
Oh—I—oh—I—oh—I—oh—I
I'm in love with your body

Every day discovering something brand new
I'm in love with the shape of you

One week in we let the story begin
We're going out on our first date
You and me are thrifty, so go all you can eat
Fill up your bag and I fill up a plate
We talk for hours and hours about the sweet and the sour
And how your family is doing okay
Leave and get in a taxi, then kiss in the backseat
Tell the driver make the radio play, and I'm singing like

Girl, you know I want your love
Your love was handmade for somebody like me
Come on now, follow my lead
I may be crazy, don't mind me
Say, boy, let's not talk too much
Grab on my waist and put that body on me
Come on now, follow my lead
Come, come on now, follow my lead

I'm in love with the shape of you
We push and pull like a magnet do
Although my heart is falling too
I'm in love with your body
And last night you were in my room
And now my bedsheets smell like you
Every day discovering something brand new
I'm in love with your body

Oh—I—oh—I—oh—I—oh—I
I'm in love with your body
Oh—I—oh—I—oh—I—oh—I
I'm in love with your body
Oh—I—oh—I—oh—I—oh—I
I'm in love with your body

Every day discovering something brand new
I'm in love with the shape of you

Come on, be my baby, come on
Come on, be my baby, come on
Come on, be my baby, come on
Come on, be my baby, come on
Come on, be my baby, come on
Come on, be my baby, come on
Come on, be my baby, come on

I'm in love with the shape of you
We push and pull like a magnet do
Although my heart is falling too
I'm in love with your body
And last night you were in my room
And now my bedsheets smell like you
Every day discovering something brand new
I'm in love with your body

Come on, be my baby, come on
Come on, be my baby, come on
I'm in love with your body
Come on, be my baby, come on
Come on, be my baby, come on
I'm in love with your body
Come on, be my baby, come on
Come on, be my baby, come on
I'm in love with your body

Every day discovering something brand new
I'm in love with the shape of you`,
        translation: [
            "클럽은 연인을 찾기엔 최고의 장소가 아니야",
            "그래서 나는 바에 가",
            "친구들과 테이블에서 술을 마시고",
            "빠르게 마시고 천천히 이야기해",
            "그리고 넌 내게 다가와서 나와만 대화를 시작해",
            "날 믿어봐, 이제 기회를 줄게",
            "내 손을 잡아, 잠깐, 주크박스에 반 모리슨 음악을 틀어",
            "그리고 우리는 춤추기 시작해, 이제 나는 이렇게 노래해",
            "",
            "여자야, 넌 내가 네 사랑을 원한다는 걸 알아",
            "네 사랑은 나 같은 사람을 위해 손으로 만든 거야",
            "자, 이제 내 리드를 따라와",
            "내가 미쳤을 수도 있어, 신경 쓰지 마",
            "이봐, 소년아, 너무 많이 말하지 말자",
            "내 허리를 잡고 네 몸을 내게 가져와",
            "자, 이제 내 리드를 따라와",
            "자, 자, 이제 내 리드를 따라와",
            "",
            "나는 네 모습과 사랑에 빠졌어",
            "우리는 자석처럼 밀고 당겨",
            "비록 내 마음도 떨어지고 있지만",
            "나는 네 몸과 사랑에 빠졌어",
            "그리고 어젯밤 넌 내 방에 있었어",
            "그리고 이제 내 침대 시트는 네 냄새가 나",
            "매일 완전히 새로운 것을 발견해",
            "나는 네 몸과 사랑에 빠졌어",
            "",
            "오—아—오—아—오—아—오—아",
            "나는 네 몸과 사랑에 빠졌어",
            "오—아—오—아—오—아—오—아",
            "나는 네 몸과 사랑에 빠졌어",
            "오—아—오—아—오—아—오—아",
            "나는 네 몸과 사랑에 빠졌어",
            "",
            "매일 완전히 새로운 것을 발견해",
            "나는 네 모습과 사랑에 빠졌어",
            "",
            "일주일이 지나 우리는 이야기를 시작했어",
            "우리는 첫 데이트를 하러 가",
            "너와 나는 검소해서 뷔페 식당에 가",
            "네 가방을 채우고 나는 접시를 채워",
            "우리는 달콤함과 쓴맛에 대해 몇 시간이고 이야기해",
            "그리고 네 가족이 잘 지내고 있다는 것에 대해",
            "떠나서 택시를 타고, 뒷좌석에서 키스해",
            "운전사에게 라디오를 틀어달라고 해, 그리고 나는 이렇게 노래해",
            "",
            "여자야, 넌 내가 네 사랑을 원한다는 걸 알아",
            "네 사랑은 나 같은 사람을 위해 손으로 만든 거야",
            "자, 이제 내 리드를 따라와",
            "내가 미쳤을 수도 있어, 신경 쓰지 마",
            "이봐, 소년아, 너무 많이 말하지 말자",
            "내 허리를 잡고 네 몸을 내게 가져와",
            "자, 이제 내 리드를 따라와",
            "자, 자, 이제 내 리드를 따라와",
            "",
            "나는 네 모습과 사랑에 빠졌어",
            "우리는 자석처럼 밀고 당겨",
            "비록 내 마음도 떨어지고 있지만",
            "나는 네 몸과 사랑에 빠졌어",
            "그리고 어젯밤 넌 내 방에 있었어",
            "그리고 이제 내 침대 시트는 네 냄새가 나",
            "매일 완전히 새로운 것을 발견해",
            "나는 네 몸과 사랑에 빠졌어",
            "",
            "오—아—오—아—오—아—오—아",
            "나는 네 몸과 사랑에 빠졌어",
            "오—아—오—아—오—아—오—아",
            "나는 네 몸과 사랑에 빠졌어",
            "오—아—오—아—오—아—오—아",
            "나는 네 몸과 사랑에 빠졌어",
            "",
            "매일 완전히 새로운 것을 발견해",
            "나는 네 모습과 사랑에 빠졌어",
            "",
            "자, 내 여자가 되어줘, 자",
            "자, 내 여자가 되어줘, 자",
            "자, 내 여자가 되어줘, 자",
            "자, 내 여자가 되어줘, 자",
            "자, 내 여자가 되어줘, 자",
            "자, 내 여자가 되어줘, 자",
            "자, 내 여자가 되어줘, 자",
            "",
            "나는 네 모습과 사랑에 빠졌어",
            "우리는 자석처럼 밀고 당겨",
            "비록 내 마음도 떨어지고 있지만",
            "나는 네 몸과 사랑에 빠졌어",
            "그리고 어젯밤 넌 내 방에 있었어",
            "그리고 이제 내 침대 시트는 네 냄새가 나",
            "매일 완전히 새로운 것을 발견해",
            "나는 네 몸과 사랑에 빠졌어",
            "",
            "자, 내 여자가 되어줘, 자",
            "자, 내 여자가 되어줘, 자",
            "나는 네 몸과 사랑에 빠졌어",
            "자, 내 여자가 되어줘, 자",
            "자, 내 여자가 되어줘, 자",
            "나는 네 몸과 사랑에 빠졌어",
            "자, 내 여자가 되어줘, 자",
            "자, 내 여자가 되어줘, 자",
            "나는 네 몸과 사랑에 빠졌어",
            "",
            "매일 완전히 새로운 것을 발견해",
            "나는 네 모습과 사랑에 빠졌어"
        ],
        vocabulary: [
            {
                word: "lover",
                pronunciation: "/ˈlʌvər/",
                meaning: "연인, 애인",
                example: "The club isn't the best place to find a lover"
            },
            {
                word: "handmade",
                pronunciation: "/ˈhændmeɪd/",
                meaning: "수제의, 손으로 만든",
                example: "Your love was handmade for somebody like me"
            },
            {
                word: "magnet",
                pronunciation: "/ˈmæɡnɪt/",
                meaning: "자석",
                example: "We push and pull like a magnet do"
            },
            {
                word: "club",
                pronunciation: "/klʌb/",
                meaning: "클럽, 동아리",
                example: "The club isn't the best place to find a lover"
            },
            {
                word: "bar",
                pronunciation: "/bɑːr/",
                meaning: "바, 술집",
                example: "So the bar is where I go"
            },
            {
                word: "shots",
                pronunciation: "/ʃɒts/",
                meaning: "술잔, 샷",
                example: "Me and my friends at the table doing shots"
            },
            {
                word: "conversation",
                pronunciation: "/ˌkɒnvəˈseɪʃən/",
                meaning: "대화",
                example: "And you come over and start up a conversation with just me"
            },
            {
                word: "jukebox",
                pronunciation: "/ˈdʒuːkbɒks/",
                meaning: "주크박스",
                example: "Take my hand, stop, put Van the Man on the jukebox"
            },
            {
                word: "bedsheets",
                pronunciation: "/ˈbedʃiːts/",
                meaning: "침대 시트, 침대보",
                example: "And now my bedsheets smell like you"
            },
            {
                word: "discovering",
                pronunciation: "/dɪˈskʌvərɪŋ/",
                meaning: "발견하는",
                example: "Every day discovering something brand new"
            },
            {
                word: "brand new",
                pronunciation: "/brænd nuː/",
                meaning: "새것 같은, 완전히 새로운",
                example: "Every day discovering something brand new"
            },
            {
                word: "thrifty",
                pronunciation: "/ˈθrɪfti/",
                meaning: "검소한, 절약하는",
                example: "You and me are thrifty, so go all you can eat"
            },
            {
                word: "all you can eat",
                pronunciation: "/ɔːl juː kæn iːt/",
                meaning: "뷔페, 무제한 식사",
                example: "You and me are thrifty, so go all you can eat"
            },
            {
                word: "follow my lead",
                pronunciation: "/ˈfɒləʊ maɪ liːd/",
                meaning: "내 리드를 따라오다, 내가 하는 대로 하다",
                example: "Come on now, follow my lead"
            },
            {
                word: "push and pull",
                pronunciation: "/pʊʃ ænd pʊl/",
                meaning: "밀고 당기다",
                example: "We push and pull like a magnet do"
            }
        ]
    },
    {
        id: 2,
        title: "Blinding Lights",
        artist: "The Weeknd",
        albumCover: "https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36",
        audioSrc: "/public/BlindingLights.wav",
        lyrics: `Yeah
I've been tryna call
I've been on my own for long enough
Maybe you can show me how to love, maybe
I'm goin' through withdrawals
You don't even have to do too much
You can turn me on with just a touch, baby
I look around and
Sin City's cold and empty (oh)
No one's around to judge me (oh)
I can't see clearly when you're gone
I said, ooh, I'm blinded by the lights
No, I can't sleep until I feel your touch
I said, ooh, I'm drowning in the night
Oh, when I'm like this, you're the one I trust
(Hey, hey, hey)
I'm running out of time
'Cause I can see the sun light up the sky
So I hit the road in overdrive, baby, oh
The city's cold and empty (oh)
No one's around to judge me (oh)
I can't see clearly when you're gone
I said, ooh, I'm blinded by the lights
No, I can't sleep until I feel your touch
I said, ooh, I'm drowning in the night
Oh, when I'm like this, you're the one I trust
I'm just walking by to let you know (by to let you know)
I could never say it on the phone (say it on the phone)
Will never let you go this time (ooh)
I said, ooh, I'm blinded by the lights
No, I can't sleep until I feel your touch
(Hey, hey, hey)
(Hey, hey, hey)
I said, ooh, I'm blinded by the lights
No, I can't sleep until I feel your touch`,
        translation: [
            "그래",
            "난 계속 전화를 걸려고 했어",
            "난 충분히 오랫동안 혼자였어",
            "아마 넌 내게 사랑하는 법을 보여줄 수 있을 거야, 아마",
            "난 금단 증상을 겪고 있어",
            "넌 너무 많이 할 필요도 없어",
            "그저 한 번의 접촉으로 날 흥분시킬 수 있어, 베이비",
            "내 주변을 둘러보니",
            "죄악의 도시는 차갑고 비어있어 (오)",
            "나를 판단할 사람은 아무도 없어 (오)",
            "네가 없으면 나는 명확하게 볼 수 없어",
            "나는 말했어, 우, 나는 불빛에 눈이 멀었어",
            "아니, 네 손길을 느낄 때까지 나는 잠들 수 없어",
            "나는 말했어, 우, 나는 밤에 빠져들고 있어",
            "오, 내가 이럴 때, 넌 내가 신뢰하는 유일한 사람이야",
            "(헤이, 헤이, 헤이)",
            "나는 시간이 부족해",
            "왜냐하면 나는 태양이 하늘을 밝히는 걸 볼 수 있으니까",
            "그래서 나는 도로를 과속으로 달려, 베이비, 오",
            "도시는 차갑고 비어있어 (오)",
            "나를 판단할 사람은 아무도 없어 (오)",
            "네가 없으면 나는 명확하게 볼 수 없어",
            "나는 말했어, 우, 나는 불빛에 눈이 멀었어",
            "아니, 네 손길을 느낄 때까지 나는 잠들 수 없어",
            "나는 말했어, 우, 나는 밤에 빠져들고 있어",
            "오, 내가 이럴 때, 넌 내가 신뢰하는 유일한 사람이야",
            "나는 그냥 지나가며 네게 알려주려고 해 (알려주려고)",
            "나는 전화로는 절대 말할 수 없었어 (전화로 말하기)",
            "이번에는 절대 널 보내지 않을 거야 (우)",
            "나는 말했어, 우, 나는 불빛에 눈이 멀었어",
            "아니, 네 손길을 느낄 때까지 나는 잠들 수 없어",
            "(헤이, 헤이, 헤이)",
            "(헤이, 헤이, 헤이)",
            "나는 말했어, 우, 나는 불빛에 눈이 멀었어",
            "아니, 네 손길을 느낄 때까지 나는 잠들 수 없어"
        ],
        vocabulary: [
            {
                word: "withdrawals",
                pronunciation: "/wɪðˈdrɔːəlz/",
                meaning: "금단 증상, 철수",
                example: "I'm going through withdrawals"
            },
            {
                word: "blinded",
                pronunciation: "/ˈblaɪndɪd/",
                meaning: "눈이 멀게 된, 눈부신",
                example: "I'm blinded by the lights"
            },
            {
                word: "drowning",
                pronunciation: "/ˈdraʊnɪŋ/",
                meaning: "익사하는, 빠져드는",
                example: "I'm drowning in the night"
            },
            {
                word: "tryna",
                pronunciation: "/ˈtraɪnə/",
                meaning: "trying to의 줄임말",
                example: "I've been tryna call"
            },
            {
                word: "show me how",
                pronunciation: "/ʃəʊ miː haʊ/",
                meaning: "내게 ~하는 법을 보여주다",
                example: "Maybe you can show me how to love, maybe"
            },
            {
                word: "turn me on",
                pronunciation: "/tɜːn miː ɒn/",
                meaning: "나를 흥분시키다, 끌리게 하다",
                example: "You can turn me on with just a touch, baby"
            },
            {
                word: "Sin City",
                pronunciation: "/sɪn ˈsɪti/",
                meaning: "죄악의 도시 (라스베가스의 별칭)",
                example: "I look around and Sin City's cold and empty"
            },
            {
                word: "judge",
                pronunciation: "/dʒʌdʒ/",
                meaning: "판단하다, 재판하다",
                example: "No one's around to judge me"
            },
            {
                word: "blinded by the lights",
                pronunciation: "/ˈblaɪndɪd baɪ ðə laɪts/",
                meaning: "불빛에 눈이 멀다",
                example: "I said, ooh, I'm blinded by the lights"
            },
            {
                word: "until I feel your touch",
                pronunciation: "/ʌnˈtɪl aɪ fiːl jɔːr tʌtʃ/",
                meaning: "네 손길을 느낄 때까지",
                example: "No, I can't sleep until I feel your touch"
            },
            {
                word: "hit the road",
                pronunciation: "/hɪt ðə rəʊd/",
                meaning: "길을 나서다, 떠나다",
                example: "So I hit the road in overdrive, baby, oh"
            },
            {
                word: "overdrive",
                pronunciation: "/ˈəʊvədraɪv/",
                meaning: "과속, 최대 출력",
                example: "So I hit the road in overdrive, baby, oh"
            },
            {
                word: "sun light up",
                pronunciation: "/sʌn laɪt ʌp/",
                meaning: "태양이 밝히다",
                example: "'Cause I can see the sun light up the sky"
            },
            {
                word: "running out of time",
                pronunciation: "/ˈrʌnɪŋ aʊt əv taɪm/",
                meaning: "시간이 부족하다",
                example: "I'm running out of time"
            },
            {
                word: "walking by",
                pronunciation: "/ˈwɔːkɪŋ baɪ/",
                meaning: "지나가다",
                example: "I'm just walking by to let you know"
            }
        ]
    },
    {
        id: 3,
        title: "Stay",
        artist: "The Kid LAROI & Justin Bieber",
        albumCover: "stay album.webp",
        audioSrc: "/public/Stay.wav",
        offset: 2.5,
        lyrics: `I do the same thing I told you that I never would
I told you I'd change, even when I knew I never could
I know that I can't find nobody else as good as you
I need you to stay, need you to stay, hey (oh)
I get drunk, wake up, I'm wasted still
I realize the time that I wasted here
I feel like you can't feel the way I feel
Oh, I'll be f- up if you can't be right here
Oh, ooh-woah (oh, ooh-woah, ooh-woah)
Oh, ooh-woah (oh, ooh-woah, ooh-woah)
Oh, ooh-woah (oh, ooh-woah, ooh-woah)
Oh, I'll be f- up if you can't be right here
I do the same thing I told you that I never would
I told you I'd change, even when I knew I never could
I know that I can't find nobody else as good as you
I need you to stay, need you to stay, hey
I do the same thing I told you that I never would
I told you I'd change, even when I knew I never could
I know that I can't find nobody else as good as you
I need you to stay, need you to stay, hey
When I'm away from you, I miss your touch (ooh)
You're the reason I believe in love
It's been difficult for me to trust (ooh)
And I'm afraid that I'ma f- it up
Ain't no way that I can leave you stranded
'Cause you ain't ever left me empty-handed
And you know that I know that I can't live without you
So, baby, stay
Oh, ooh-woah (oh, ooh-woah, ooh-woah)
Oh, ooh-woah (oh, ooh-woah, ooh-woah)
Oh, ooh-woah (oh, ooh-woah, ooh-woah)
I'll be f- up if you can't be right here
I do the same thing I told you that I never would
I told you I'd change, even when I knew I never could
I know that I can't find nobody else as good as you
I need you to stay, need you to stay, hey
I do the same thing I told you that I never would
I told you I'd change, even when I knew I never could
I know that I can't find nobody else as good as you
I need you to stay, need you to stay, hey
Woah-oh
I need you to stay, need you to stay, hey`,
        translation: [
            "나는 내가 절대 하지 않겠다고 말했던 같은 일을 해",
            "나는 네게 변하겠다고 말했어, 내가 절대 변할 수 없다는 걸 알고 있었는데도",
            "나는 넌만큼 좋은 사람을 찾을 수 없다는 걸 알아",
            "나는 네가 머물러주길 필요해, 네가 머물러주길 필요해, 헤이 (오)",
            "나는 취하고, 깨어나, 여전히 낭비되고 있어",
            "나는 내가 여기서 낭비한 시간을 깨달아",
            "나는 네가 내가 느끼는 방식을 느낄 수 없다고 느껴",
            "오, 네가 바로 여기에 없으면 나는 망가질 거야",
            "오, 우-워아 (오, 우-워아, 우-워아)",
            "오, 우-워아 (오, 우-워아, 우-워아)",
            "오, 우-워아 (오, 우-워아, 우-워아)",
            "오, 네가 바로 여기에 없으면 나는 망가질 거야",
            "나는 내가 절대 하지 않겠다고 말했던 같은 일을 해",
            "나는 네게 변하겠다고 말했어, 내가 절대 변할 수 없다는 걸 알고 있었는데도",
            "나는 넌만큼 좋은 사람을 찾을 수 없다는 걸 알아",
            "나는 네가 머물러주길 필요해, 네가 머물러주길 필요해, 헤이",
            "나는 내가 절대 하지 않겠다고 말했던 같은 일을 해",
            "나는 네게 변하겠다고 말했어, 내가 절대 변할 수 없다는 걸 알고 있었는데도",
            "나는 넌만큼 좋은 사람을 찾을 수 없다는 걸 알아",
            "나는 네가 머물러주길 필요해, 네가 머물러주길 필요해, 헤이",
            "내가 너에게서 떨어져 있을 때, 나는 네 손길을 그리워해 (우)",
            "넌 내가 사랑을 믿게 된 이유야",
            "내가 신뢰하는 것은 어려웠어 (우)",
            "그리고 나는 내가 망칠까봐 두려워",
            "내가 널 버려둘 방법은 없어",
            "왜냐하면 넌 절대 나를 비어있게 두지 않았으니까",
            "그리고 넌 내가 너 없이는 살 수 없다는 걸 알고 있다는 걸 알아",
            "그래서, 베이비, 머물러줘",
            "오, 우-워아 (오, 우-워아, 우-워아)",
            "오, 우-워아 (오, 우-워아, 우-워아)",
            "오, 우-워아 (오, 우-워아, 우-워아)",
            "네가 바로 여기에 없으면 나는 망가질 거야",
            "나는 내가 절대 하지 않겠다고 말했던 같은 일을 해",
            "나는 네게 변하겠다고 말했어, 내가 절대 변할 수 없다는 걸 알고 있었는데도",
            "나는 넌만큼 좋은 사람을 찾을 수 없다는 걸 알아",
            "나는 네가 머물러주길 필요해, 네가 머물러주길 필요해, 헤이",
            "나는 내가 절대 하지 않겠다고 말했던 같은 일을 해",
            "나는 네게 변하겠다고 말했어, 내가 절대 변할 수 없다는 걸 알고 있었는데도",
            "나는 넌만큼 좋은 사람을 찾을 수 없다는 걸 알아",
            "나는 네가 머물러주길 필요해, 네가 머물러주길 필요해, 헤이",
            "워아-오",
            "나는 네가 머물러주길 필요해, 네가 머물러주길 필요해, 헤이"
        ],
        vocabulary: [
            {
                word: "wasted",
                pronunciation: "/ˈweɪstɪd/",
                meaning: "낭비된, 술에 취한",
                example: "I get drunk, wake up, I'm wasted still"
            },
            {
                word: "realize",
                pronunciation: "/ˈriːəlaɪz/",
                meaning: "깨닫다, 인식하다",
                example: "I realize the time that I wasted here"
            },
            {
                word: "happier",
                pronunciation: "/ˈhæpiər/",
                meaning: "더 행복한",
                example: "When I'm away from you, I'm happier than ever"
            },
            {
                word: "told you",
                pronunciation: "/təʊld juː/",
                meaning: "네게 말했어",
                example: "I do the same thing I told you that I never would"
            },
            {
                word: "never would",
                pronunciation: "/ˈnevər wʊd/",
                meaning: "절대 하지 않을",
                example: "I do the same thing I told you that I never would"
            },
            {
                word: "nobody else",
                pronunciation: "/ˈnəʊbədi els/",
                meaning: "다른 아무도",
                example: "I know that I can't find nobody else as good as you"
            },
            {
                word: "need you to stay",
                pronunciation: "/niːd juː tuː steɪ/",
                meaning: "네가 머물러주길 필요해",
                example: "I need you to stay, need you to stay, hey"
            },
            {
                word: "get drunk",
                pronunciation: "/ɡet drʌŋk/",
                meaning: "술에 취하다",
                example: "I get drunk, wake up, I'm wasted still"
            },
            {
                word: "wake up",
                pronunciation: "/weɪk ʌp/",
                meaning: "깨어나다",
                example: "I get drunk, wake up, I'm wasted still"
            },
            {
                word: "wasted time",
                pronunciation: "/ˈweɪstɪd taɪm/",
                meaning: "낭비한 시간",
                example: "I realize the time that I wasted here"
            },
            {
                word: "feel the way I feel",
                pronunciation: "/fiːl ðə weɪ aɪ fiːl/",
                meaning: "내가 느끼는 방식으로 느끼다",
                example: "I feel like you can't feel the way I feel"
            },
            {
                word: "fucked up",
                pronunciation: "/fʌkt ʌp/",
                meaning: "망가진, 심각하게 잘못된",
                example: "I'll be fucked up if you can't be right here"
            },
            {
                word: "right here",
                pronunciation: "/raɪt hɪər/",
                meaning: "바로 여기에",
                example: "I'll be fucked up if you can't be right here"
            },
            {
                word: "away from you",
                pronunciation: "/əˈweɪ frəm juː/",
                meaning: "너에게서 떨어져",
                example: "When I'm away from you, I'm happier than ever"
            },
            {
                word: "happier than ever",
                pronunciation: "/ˈhæpiər ðæn ˈevər/",
                meaning: "그 어느 때보다 더 행복한",
                example: "When I'm away from you, I'm happier than ever"
            },
            {
                word: "explain it better",
                pronunciation: "/ɪkˈspleɪn ɪt ˈbetər/",
                meaning: "더 잘 설명하다",
                example: "Wish I could explain it better"
            },
            {
                word: "give me a reason",
                pronunciation: "/ɡɪv miː ə ˈriːzən/",
                meaning: "나에게 이유를 주다",
                example: "I wish it wasn't true, give me a reason to"
            },
            {
                word: "as good as you",
                pronunciation: "/æz ɡʊd æz juː/",
                meaning: "너만큼 좋은",
                example: "I know that I can't find nobody else as good as you"
            }
        ]
    }
];

