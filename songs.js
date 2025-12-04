// 팝송 데이터
const songs = [
    {
        id: 1,
        title: "Shape of You",
        artist: "Ed Sheeran",
        albumCover: "https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96",
        audioUrl: null,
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
        audioUrl: null,
        lyrics: `Yeah
I've been tryna call
I've been on my own for long enough
Maybe you can show me how to love, maybe
I'm going through withdrawals
You don't even have to do too much
You can turn me on with just a touch, baby

I look around and Sin City's cold and empty (oh)
No one's around to judge me (oh)
I can't see clearly when you're gone
I said, ooh, I'm blinded by the lights
No, I can't sleep until I feel your touch
I said, ooh, I'm drowning in the night
Oh, when I'm like this, you're the one I trust

Hey, hey, hey

I'm running out of time
'Cause I can see the sun light up the sky
So I hit the road in overdrive, baby, oh

I look around and Sin City's cold and empty (oh)
No one's around to judge me (oh)
I can't see clearly when you're gone
I said, ooh, I'm blinded by the lights
No, I can't sleep until I feel your touch
I said, ooh, I'm drowning in the night
Oh, when I'm like this, you're the one I trust

I'm just walking by to let you know (by to let you know)
I can't say it, I can't say it, I can't say it
I'm blinded by the lights (oh)
I can't sleep until I feel your touch

I said, ooh, I'm blinded by the lights
No, I can't sleep until I feel your touch
I said, ooh, I'm drowning in the night
Oh, when I'm like this, you're the one I trust

I said, ooh, I'm blinded by the lights
No, I can't sleep until I feel your touch
I said, ooh, I'm drowning in the night
Oh, when I'm like this, you're the one I trust`,
        translation: [
            "그래",
            "난 계속 전화를 걸려고 했어",
            "난 충분히 오랫동안 혼자였어",
            "아마 넌 내게 사랑하는 법을 보여줄 수 있을 거야, 아마",
            "난 금단 증상을 겪고 있어",
            "넌 너무 많이 할 필요도 없어",
            "그저 한 번의 접촉으로 날 흥분시킬 수 있어, 베이비",
            "",
            "내 주변을 둘러보니 죄악의 도시는 차갑고 비어있어 (오)",
            "나를 판단할 사람은 아무도 없어 (오)",
            "네가 없으면 나는 명확하게 볼 수 없어",
            "나는 말했어, 우, 나는 불빛에 눈이 멀었어",
            "아니, 네 손길을 느낄 때까지 나는 잠들 수 없어",
            "나는 말했어, 우, 나는 밤에 빠져들고 있어",
            "오, 내가 이럴 때, 넌 내가 신뢰하는 유일한 사람이야",
            "",
            "헤이, 헤이, 헤이",
            "",
            "나는 시간이 부족해",
            "왜냐하면 나는 태양이 하늘을 밝히는 걸 볼 수 있으니까",
            "그래서 나는 도로를 과속으로 달려, 베이비, 오",
            "",
            "내 주변을 둘러보니 죄악의 도시는 차갑고 비어있어 (오)",
            "나를 판단할 사람은 아무도 없어 (오)",
            "네가 없으면 나는 명확하게 볼 수 없어",
            "나는 말했어, 우, 나는 불빛에 눈이 멀었어",
            "아니, 네 손길을 느낄 때까지 나는 잠들 수 없어",
            "나는 말했어, 우, 나는 밤에 빠져들고 있어",
            "오, 내가 이럴 때, 넌 내가 신뢰하는 유일한 사람이야",
            "",
            "나는 그냥 지나가며 네게 알려주려고 해 (알려주려고)",
            "나는 말할 수 없어, 말할 수 없어, 말할 수 없어",
            "나는 불빛에 눈이 멀었어 (오)",
            "네 손길을 느낄 때까지 나는 잠들 수 없어",
            "",
            "나는 말했어, 우, 나는 불빛에 눈이 멀었어",
            "아니, 네 손길을 느낄 때까지 나는 잠들 수 없어",
            "나는 말했어, 우, 나는 밤에 빠져들고 있어",
            "오, 내가 이럴 때, 넌 내가 신뢰하는 유일한 사람이야",
            "",
            "나는 말했어, 우, 나는 불빛에 눈이 멀었어",
            "아니, 네 손길을 느낄 때까지 나는 잠들 수 없어",
            "나는 말했어, 우, 나는 밤에 빠져들고 있어",
            "오, 내가 이럴 때, 넌 내가 신뢰하는 유일한 사람이야"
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
        title: "Watermelon Sugar",
        artist: "Harry Styles",
        albumCover: "fine line 앨범커버.jpg",
        audioUrl: null,
        lyrics: `Tastes like strawberries
On a summer evenin'
And it sounds just like a song
I want more berries
And that summer feelin'
It's so wonderful and warm
Breathe me in, breathe me out
I don't know if I could ever go without
Watermelon sugar high
Watermelon sugar high
Watermelon sugar high
Watermelon sugar high

I just want to taste it, I just want to taste it
Watermelon sugar high
I just want to taste it, I just want to taste it
Watermelon sugar high

Tastes like strawberries
On a summer evenin'
And it sounds just like a song
I want your belly
And that summer feelin'
I'm just thinking out loud
I don't know if I could ever go without
Watermelon sugar high
Watermelon sugar high
Watermelon sugar high
Watermelon sugar high

I just want to taste it, I just want to taste it
Watermelon sugar high
I just want to taste it, I just want to taste it
Watermelon sugar high

I just want to taste it, I just want to taste it
Watermelon sugar high
I just want to taste it, I just want to taste it
Watermelon sugar high

Breathe me in, breathe me out
I don't know if I could ever go without
Watermelon sugar high
Watermelon sugar high
Watermelon sugar high
Watermelon sugar high

I just want to taste it, I just want to taste it
Watermelon sugar high
I just want to taste it, I just want to taste it
Watermelon sugar high`,
        translation: [
            "딸기 맛이 나",
            "여름 저녁에",
            "그리고 그것은 마치 노래처럼 들려",
            "나는 더 많은 딸기를 원해",
            "그리고 그 여름 느낌",
            "너무 멋지고 따뜻해",
            "날 들이마셔, 날 내뱉어",
            "나는 그것 없이는 살 수 있을지 모르겠어",
            "수박 설탕 하이",
            "수박 설탕 하이",
            "수박 설탕 하이",
            "수박 설탕 하이",
            "",
            "난 그냥 맛보고 싶어, 난 그냥 맛보고 싶어",
            "수박 설탕 하이",
            "난 그냥 맛보고 싶어, 난 그냥 맛보고 싶어",
            "수박 설탕 하이",
            "",
            "딸기 맛이 나",
            "여름 저녁에",
            "그리고 그것은 마치 노래처럼 들려",
            "나는 네 배를 원해",
            "그리고 그 여름 느낌",
            "난 그냥 생각을 말하는 거야",
            "나는 그것 없이는 살 수 있을지 모르겠어",
            "수박 설탕 하이",
            "수박 설탕 하이",
            "수박 설탕 하이",
            "수박 설탕 하이",
            "",
            "난 그냥 맛보고 싶어, 난 그냥 맛보고 싶어",
            "수박 설탕 하이",
            "난 그냥 맛보고 싶어, 난 그냥 맛보고 싶어",
            "수박 설탕 하이",
            "",
            "난 그냥 맛보고 싶어, 난 그냥 맛보고 싶어",
            "수박 설탕 하이",
            "난 그냥 맛보고 싶어, 난 그냥 맛보고 싶어",
            "수박 설탕 하이",
            "",
            "날 들이마셔, 날 내뱉어",
            "나는 그것 없이는 살 수 있을지 모르겠어",
            "수박 설탕 하이",
            "수박 설탕 하이",
            "수박 설탕 하이",
            "수박 설탕 하이",
            "",
            "난 그냥 맛보고 싶어, 난 그냥 맛보고 싶어",
            "수박 설탕 하이"
        ],
        vocabulary: [
            {
                word: "watermelon",
                pronunciation: "/ˈwɔːtərmelən/",
                meaning: "수박",
                example: "Watermelon sugar high"
            },
            {
                word: "strawberries",
                pronunciation: "/ˈstrɔːberiz/",
                meaning: "딸기들",
                example: "Tastes like strawberries"
            },
            {
                word: "wonderful",
                pronunciation: "/ˈwʌndərfəl/",
                meaning: "훌륭한, 멋진",
                example: "It's so wonderful and warm"
            },
            {
                word: "tastes like",
                pronunciation: "/teɪsts laɪk/",
                meaning: "~맛이 나다",
                example: "Tastes like strawberries"
            },
            {
                word: "summer evening",
                pronunciation: "/ˈsʌmər ˈiːvnɪŋ/",
                meaning: "여름 저녁",
                example: "On a summer evenin'"
            },
            {
                word: "sounds like",
                pronunciation: "/saʊnds laɪk/",
                meaning: "~처럼 들리다",
                example: "And it sounds just like a song"
            },
            {
                word: "summer feeling",
                pronunciation: "/ˈsʌmər ˈfiːlɪŋ/",
                meaning: "여름 느낌",
                example: "And that summer feelin'"
            },
            {
                word: "breathe in",
                pronunciation: "/briːð ɪn/",
                meaning: "들여마시다",
                example: "Breathe me in, breathe me out"
            },
            {
                word: "breathe out",
                pronunciation: "/briːð aʊt/",
                meaning: "내쉬다",
                example: "Breathe me in, breathe me out"
            },
            {
                word: "go without",
                pronunciation: "/ɡəʊ wɪˈðaʊt/",
                meaning: "~없이 지내다",
                example: "I don't know if I could ever go without"
            },
            {
                word: "watermelon sugar high",
                pronunciation: "/ˈwɔːtərmelən ˈʃʊɡər haɪ/",
                meaning: "수박 설탕 하이 (행복감, 흥분감)",
                example: "Watermelon sugar high"
            },
            {
                word: "belly",
                pronunciation: "/ˈbeli/",
                meaning: "배, 복부",
                example: "I want your belly"
            },
            {
                word: "thinking out loud",
                pronunciation: "/ˈθɪŋkɪŋ aʊt laʊd/",
                meaning: "생각을 말하다, 생각을 소리내어 말하다",
                example: "I'm just thinking out loud"
            },
            {
                word: "berries",
                pronunciation: "/ˈberiz/",
                meaning: "베리류 (딸기, 블루베리 등)",
                example: "I want more berries"
            },
            {
                word: "warm",
                pronunciation: "/wɔːm/",
                meaning: "따뜻한",
                example: "It's so wonderful and warm"
            }
        ]
    },
    {
        id: 4,
        title: "Levitating",
        artist: "Dua Lipa",
        albumCover: "https://upload.wikimedia.org/wikipedia/en/f/f5/Dua_Lipa_-_Future_Nostalgia_%28Official_Album_Cover%29.png",
        audioUrl: null,
        lyrics: `If you wanna run away with me, I know a galaxy
And I can take you for a ride
I had a premonition that we fell into a rhythm
Where the music don't stop for life
Glitter in the sky, glitter in my eyes
Shining just the way I like
If you're feeling like you need a little bit of company
You met me at the perfect time

You want me, I want you, baby
My sugarboo, I'm levitating
The Milky Way is we're renegading
Yeah, yeah, yeah, yeah, yeah

I got you, moonlight, you're my starlight
I need you all night, come on, dance with me
I'm levitating
You, moonlight, you're my starlight
I need you all night, come on, dance with me
I'm levitating

I believe that you're for me, I feel it in our energy
I see you written in the stars
We can go wherever, so let's do it now or never
Baby, nothing's ever, ever too far
Glitter in the sky, glitter in my eyes
Shining just the way I like
If you're feeling like you need a little bit of company
You met me at the perfect time

You want me, I want you, baby
My sugarboo, I'm levitating
The Milky Way is we're renegading
Yeah, yeah, yeah, yeah, yeah

I got you, moonlight, you're my starlight
I need you all night, come on, dance with me
I'm levitating
You, moonlight, you're my starlight
I need you all night, come on, dance with me
I'm levitating

You can fly away with me tonight
You can fly away with me tonight
Baby, let me take you for a ride
Yeah, yeah, yeah, yeah, yeah
I'm levitating

You can fly away with me tonight
You can fly away with me tonight
Baby, let me take you for a ride
Yeah, yeah, yeah, yeah, yeah
I'm levitating

My love is like a rocket, watch it blast off
And I'm feeling so electric, dance my ass off
And even if I wanted to, I can't stop
Yeah, yeah, yeah, yeah, yeah

My love is like a rocket, watch it blast off
And I'm feeling so electric, dance my ass off
And even if I wanted to, I can't stop
Yeah, yeah, yeah, yeah, yeah

I got you, moonlight, you're my starlight
I need you all night, come on, dance with me
I'm levitating
You, moonlight, you're my starlight
I need you all night, come on, dance with me
I'm levitating

You can fly away with me tonight
You can fly away with me tonight
Baby, let me take you for a ride
Yeah, yeah, yeah, yeah, yeah
I'm levitating`,
        translation: [
            "만약 네가 나와 함께 도망치고 싶다면, 나는 은하계를 알아",
            "그리고 나는 널 데려갈 수 있어",
            "나는 우리가 리듬에 빠졌다는 예감이 있었어",
            "음악이 평생 멈추지 않는 곳",
            "하늘의 반짝임, 내 눈의 반짝임",
            "내가 좋아하는 방식으로 빛나",
            "만약 네가 약간의 동반자가 필요하다고 느낀다면",
            "넌 완벽한 시간에 나를 만났어",
            "",
            "넌 나를 원해, 나는 널 원해, 베이비",
            "내 달콤한 사람, 나는 떠오르고 있어",
            "은하수는 우리가 반역하는 곳이야",
            "예, 예, 예, 예, 예",
            "",
            "나는 널 가졌어, 달빛, 넌 내 별빛이야",
            "나는 밤새 널 필요해, 자, 나와 춤춰",
            "나는 떠오르고 있어",
            "너, 달빛, 넌 내 별빛이야",
            "나는 밤새 널 필요해, 자, 나와 춤춰",
            "나는 떠오르고 있어",
            "",
            "나는 넌 나를 위한 사람이라고 믿어, 나는 우리의 에너지에서 느껴",
            "나는 별에 쓰여진 널 봐",
            "우리는 어디든 갈 수 있어, 그러니 지금 하거나 절대 안 해",
            "베이비, 아무것도 결코 너무 멀지 않아",
            "하늘의 반짝임, 내 눈의 반짝임",
            "내가 좋아하는 방식으로 빛나",
            "만약 네가 약간의 동반자가 필요하다고 느낀다면",
            "넌 완벽한 시간에 나를 만났어",
            "",
            "넌 나를 원해, 나는 널 원해, 베이비",
            "내 달콤한 사람, 나는 떠오르고 있어",
            "은하수는 우리가 반역하는 곳이야",
            "예, 예, 예, 예, 예",
            "",
            "나는 널 가졌어, 달빛, 넌 내 별빛이야",
            "나는 밤새 널 필요해, 자, 나와 춤춰",
            "나는 떠오르고 있어",
            "너, 달빛, 넌 내 별빛이야",
            "나는 밤새 널 필요해, 자, 나와 춤춰",
            "나는 떠오르고 있어",
            "",
            "넌 오늘 밤 나와 함께 날아갈 수 있어",
            "넌 오늘 밤 나와 함께 날아갈 수 있어",
            "베이비, 내가 널 데려가게 해",
            "예, 예, 예, 예, 예",
            "나는 떠오르고 있어"
        ],
        vocabulary: [
            {
                word: "levitating",
                pronunciation: "/ˈlevɪteɪtɪŋ/",
                meaning: "공중에 떠오르는",
                example: "I'm levitating"
            },
            {
                word: "galaxy",
                pronunciation: "/ˈɡæləksi/",
                meaning: "은하계",
                example: "I know a galaxy"
            },
            {
                word: "premonition",
                pronunciation: "/ˌpriːməˈnɪʃən/",
                meaning: "예감, 전조",
                example: "I had a premonition that we fell into a rhythm"
            },
            {
                word: "renegading",
                pronunciation: "/ˈrenɪɡeɪdɪŋ/",
                meaning: "반역하는, 배반하는",
                example: "The Milky Way is we're renegading"
            },
            {
                word: "run away with me",
                pronunciation: "/rʌn əˈweɪ wɪð miː/",
                meaning: "나와 함께 도망치다",
                example: "If you wanna run away with me, I know a galaxy"
            },
            {
                word: "take you for a ride",
                pronunciation: "/teɪk juː fɔːr ə raɪd/",
                meaning: "널 데려가다, 함께 가다",
                example: "And I can take you for a ride"
            },
            {
                word: "fell into a rhythm",
                pronunciation: "/fel ˈɪntuː ə ˈrɪðəm/",
                meaning: "리듬에 빠지다",
                example: "I had a premonition that we fell into a rhythm"
            },
            {
                word: "glitter",
                pronunciation: "/ˈɡlɪtər/",
                meaning: "반짝임, 반짝이다",
                example: "Glitter in the sky, glitter in my eyes"
            },
            {
                word: "company",
                pronunciation: "/ˈkʌmpəni/",
                meaning: "동반, 친구, 회사",
                example: "If you're feeling like you need a little bit of company"
            },
            {
                word: "perfect time",
                pronunciation: "/ˈpɜːfɪkt taɪm/",
                meaning: "완벽한 시간",
                example: "You met me at the perfect time"
            },
            {
                word: "sugarboo",
                pronunciation: "/ˈʃʊɡəbuː/",
                meaning: "달콤한 사람 (애칭)",
                example: "My sugarboo, I'm levitating"
            },
            {
                word: "Milky Way",
                pronunciation: "/ˈmɪlki weɪ/",
                meaning: "은하수",
                example: "The Milky Way is we're renegading"
            },
            {
                word: "moonlight",
                pronunciation: "/ˈmuːnlaɪt/",
                meaning: "달빛",
                example: "I got you, moonlight, you're my starlight"
            },
            {
                word: "starlight",
                pronunciation: "/ˈstɑːrlaɪt/",
                meaning: "별빛",
                example: "I got you, moonlight, you're my starlight"
            },
            {
                word: "all night",
                pronunciation: "/ɔːl naɪt/",
                meaning: "밤새, 하룻밤 내내",
                example: "I need you all night, come on, dance with me"
            },
            {
                word: "energy",
                pronunciation: "/ˈenərdʒi/",
                meaning: "에너지, 기운",
                example: "I believe that you're for me, I feel it in our energy"
            },
            {
                word: "written in the stars",
                pronunciation: "/ˈrɪtən ɪn ðə stɑːrz/",
                meaning: "별에 쓰여 있다, 운명이다",
                example: "I see you written in the stars"
            },
            {
                word: "now or never",
                pronunciation: "/naʊ ɔːr ˈnevər/",
                meaning: "지금 아니면 절대 안 된다",
                example: "We can go wherever, so let's do it now or never"
            },
            {
                word: "fly away",
                pronunciation: "/flaɪ əˈweɪ/",
                meaning: "날아가다, 떠나다",
                example: "You can fly away with me tonight"
            },
            {
                word: "like a rocket",
                pronunciation: "/laɪk ə ˈrɒkɪt/",
                meaning: "로켓처럼",
                example: "My love is like a rocket, watch it blast off"
            },
            {
                word: "blast off",
                pronunciation: "/blɑːst ɒf/",
                meaning: "발사되다, 날아오르다",
                example: "My love is like a rocket, watch it blast off"
            },
            {
                word: "electric",
                pronunciation: "/ɪˈlektrɪk/",
                meaning: "전기의, 전기가 흐르는",
                example: "And I'm feeling so electric, dance my ass off"
            },
            {
                word: "dance my ass off",
                pronunciation: "/dæns maɪ æs ɒf/",
                meaning: "신나게 춤추다",
                example: "And I'm feeling so electric, dance my ass off"
            }
        ]
    },
    {
        id: 5,
        title: "Good 4 U",
        artist: "Olivia Rodrigo",
        albumCover: "sour 앨범커버.jpg",
        audioUrl: null,
        lyrics: `Well, good for you, I guess you moved on really easily
You found a new girl and it only took a couple weeks
Remember when you said that you wanted to give me the world?
And good for you, I guess that you're getting everything you want
You bought a new car and your career's really taking off
It's like we never even happened, baby, what the fuck is up with that?

Well, good for you, you look happy and healthy, not me
If you ever cared to ask
Good for you, you're doing great out there without me, baby
God, I wish that I could do that
I've lost my mind, I've spent the night
Crying on the floor of my bathroom
But you're so unaffected, I really don't get it
But I guess good for you

Well, good for you, I guess you moved on really easily
You found a new girl and it only took a couple weeks
Remember when you said that you wanted to give me the world?
And good for you, I guess that you're getting everything you want
You bought a new car and your career's really taking off
It's like we never even happened, baby, what the fuck is up with that?

Well, good for you, you look happy and healthy, not me
If you ever cared to ask
Good for you, you're doing great out there without me, baby
God, I wish that I could do that
I've lost my mind, I've spent the night
Crying on the floor of my bathroom
But you're so unaffected, I really don't get it
But I guess good for you

Maybe I'm too emotional
Or maybe you never cared at all
Maybe I'm too emotional
Your apathy's like a wound in salt
Maybe I'm too emotional
Or maybe you never cared at all
Maybe I'm too emotional
Your apathy's like a wound in salt

Well, good for you, you look happy and healthy, not me
If you ever cared to ask
Good for you, you're doing great out there without me, baby
God, I wish that I could do that
I've lost my mind, I've spent the night
Crying on the floor of my bathroom
But you're so unaffected, I really don't get it
But I guess good for you`,
        translation: [
            "음, 잘됐네, 넌 정말 쉽게 넘어간 것 같아",
            "넌 새 여자를 찾았고 단지 몇 주밖에 걸리지 않았어",
            "네가 나에게 세상을 주고 싶다고 말했던 때를 기억해?",
            "그리고 잘됐네, 넌 원하는 모든 것을 얻고 있는 것 같아",
            "넌 새 차를 샀고 네 경력은 정말 잘 나가고 있어",
            "마치 우리가 전혀 일어나지 않은 것 같아, 베이비, 그게 뭐야?",
            "",
            "음, 잘됐네, 넌 행복하고 건강해 보여, 나는 아니지만",
            "만약 네가 한 번이라도 물어봤다면",
            "잘됐네, 넌 나 없이도 정말 잘하고 있어, 베이비",
            "하나님, 나도 그럴 수 있으면 좋겠어",
            "나는 정신을 잃었어, 나는 밤을 보냈어",
            "내 화장실 바닥에서 울면서",
            "하지만 넌 너무 무관심해, 나는 정말 이해가 안 가",
            "하지만 잘됐다고 생각해",
            "",
            "음, 잘됐네, 넌 정말 쉽게 넘어간 것 같아",
            "넌 새 여자를 찾았고 단지 몇 주밖에 걸리지 않았어",
            "네가 나에게 세상을 주고 싶다고 말했던 때를 기억해?",
            "그리고 잘됐네, 넌 원하는 모든 것을 얻고 있는 것 같아",
            "넌 새 차를 샀고 네 경력은 정말 잘 나가고 있어",
            "마치 우리가 전혀 일어나지 않은 것 같아, 베이비, 그게 뭐야?",
            "",
            "음, 잘됐네, 넌 행복하고 건강해 보여, 나는 아니지만",
            "만약 네가 한 번이라도 물어봤다면",
            "잘됐네, 넌 나 없이도 정말 잘하고 있어, 베이비",
            "하나님, 나도 그럴 수 있으면 좋겠어",
            "나는 정신을 잃었어, 나는 밤을 보냈어",
            "내 화장실 바닥에서 울면서",
            "하지만 넌 너무 무관심해, 나는 정말 이해가 안 가",
            "하지만 잘됐다고 생각해",
            "",
            "아마 나는 너무 감정적일 거야",
            "아니면 넌 전혀 신경 쓰지 않았을 거야",
            "아마 나는 너무 감정적일 거야",
            "네 무관심은 소금을 뿌린 상처 같아",
            "아마 나는 너무 감정적일 거야",
            "아니면 넌 전혀 신경 쓰지 않았을 거야",
            "아마 나는 너무 감정적일 거야",
            "네 무관심은 소금을 뿌린 상처 같아",
            "",
            "음, 잘됐네, 넌 행복하고 건강해 보여, 나는 아니지만",
            "만약 네가 한 번이라도 물어봤다면",
            "잘됐네, 넌 나 없이도 정말 잘하고 있어, 베이비",
            "하나님, 나도 그럴 수 있으면 좋겠어",
            "나는 정신을 잃었어, 나는 밤을 보냈어",
            "내 화장실 바닥에서 울면서",
            "하지만 넌 너무 무관심해, 나는 정말 이해가 안 가",
            "하지만 잘됐다고 생각해"
        ],
        vocabulary: [
            {
                word: "unaffected",
                pronunciation: "/ˌʌnəˈfektɪd/",
                meaning: "영향받지 않은, 무관심한",
                example: "But you're so unaffected, I really don't get it"
            },
            {
                word: "apathy",
                pronunciation: "/ˈæpəθi/",
                meaning: "무관심, 냉담",
                example: "Your apathy's like a wound in salt"
            },
            {
                word: "emotional",
                pronunciation: "/ɪˈmoʊʃənəl/",
                meaning: "감정적인",
                example: "Maybe I'm too emotional"
            },
            {
                word: "good for you",
                pronunciation: "/ɡʊd fɔːr juː/",
                meaning: "잘됐네 (반어적 표현)",
                example: "Well, good for you, I guess you moved on really easily"
            },
            {
                word: "moved on",
                pronunciation: "/muːvd ɒn/",
                meaning: "넘어가다, 이별 후 회복하다",
                example: "Well, good for you, I guess you moved on really easily"
            },
            {
                word: "easily",
                pronunciation: "/ˈiːzəli/",
                meaning: "쉽게",
                example: "Well, good for you, I guess you moved on really easily"
            },
            {
                word: "couple weeks",
                pronunciation: "/ˈkʌpəl wiːks/",
                meaning: "몇 주",
                example: "You found a new girl and it only took a couple weeks"
            },
            {
                word: "give me the world",
                pronunciation: "/ɡɪv miː ðə wɜːrld/",
                meaning: "나에게 세상을 주다, 모든 것을 주다",
                example: "Remember when you said that you wanted to give me the world?"
            },
            {
                word: "taking off",
                pronunciation: "/ˈteɪkɪŋ ɒf/",
                meaning: "이륙하다, 성공하기 시작하다",
                example: "You bought a new car and your career's really taking off"
            },
            {
                word: "career",
                pronunciation: "/kəˈrɪər/",
                meaning: "경력, 직업",
                example: "You bought a new car and your career's really taking off"
            },
            {
                word: "what the fuck",
                pronunciation: "/wɒt ðə fʌk/",
                meaning: "뭐야 (강한 감정 표현)",
                example: "It's like we never even happened, baby, what the fuck is up with that?"
            },
            {
                word: "healthy",
                pronunciation: "/ˈhelθi/",
                meaning: "건강한",
                example: "Well, good for you, you look happy and healthy, not me"
            },
            {
                word: "lost my mind",
                pronunciation: "/lɒst maɪ maɪnd/",
                meaning: "정신을 잃다, 미치다",
                example: "I've lost my mind, I've spent the night"
            },
            {
                word: "crying on the floor",
                pronunciation: "/ˈkraɪɪŋ ɒn ðə flɔːr/",
                meaning: "바닥에서 울다",
                example: "I've lost my mind, I've spent the night crying on the floor of my bathroom"
            },
            {
                word: "bathroom",
                pronunciation: "/ˈbɑːθruːm/",
                meaning: "화장실, 욕실",
                example: "I've lost my mind, I've spent the night crying on the floor of my bathroom"
            },
            {
                word: "wound in salt",
                pronunciation: "/wuːnd ɪn sɔːlt/",
                meaning: "소금을 뿌린 상처, 고통스러운",
                example: "Your apathy's like a wound in salt"
            },
            {
                word: "really don't get it",
                pronunciation: "/ˈrɪəli dəʊnt ɡet ɪt/",
                meaning: "정말 이해가 안 가다",
                example: "But you're so unaffected, I really don't get it"
            }
        ]
    },
    {
        id: 6,
        title: "Stay",
        artist: "The Kid LAROI & Justin Bieber",
        albumCover: "https://i.scdn.co/image/ab67616d0000b273c5649add07ed3720be9d5526",
        audioUrl: null,
        lyrics: `I do the same thing I told you that I never would
I told you I'd change, even when I knew I never could
I know that I can't find nobody else as good as you
I need you to stay, need you to stay, hey

I get drunk, wake up, I'm wasted still
I realize the time that I wasted here
I feel like you can't feel the way I feel
I'll be fucked up if you can't be right here

When I'm away from you, I'm happier than ever
Wish I could explain it better
I wish it wasn't true, give me a reason to

Oh, I do the same thing I told you that I never would
I told you I'd change, even when I knew I never could
I know that I can't find nobody else as good as you
I need you to stay, need you to stay, hey

Oh, I do the same thing I told you that I never would
I told you I'd change, even when I knew I never could
I know that I can't find nobody else as good as you
I need you to stay, need you to stay, hey

When I'm away from you, I'm happier than ever
Wish I could explain it better
I wish it wasn't true, give me a reason to

Oh, I do the same thing I told you that I never would
I told you I'd change, even when I knew I never could
I know that I can't find nobody else as good as you
I need you to stay, need you to stay, hey

I do the same thing I told you that I never would
I told you I'd change, even when I knew I never could
I know that I can't find nobody else as good as you
I need you to stay, need you to stay, hey`,
        translation: [
            "나는 내가 절대 하지 않겠다고 말했던 같은 일을 해",
            "나는 네게 변하겠다고 말했어, 내가 절대 변할 수 없다는 걸 알고 있었는데도",
            "나는 넌만큼 좋은 사람을 찾을 수 없다는 걸 알아",
            "나는 네가 머물러주길 필요해, 네가 머물러주길 필요해, 헤이",
            "",
            "나는 취하고, 깨어나, 여전히 낭비되고 있어",
            "나는 내가 여기서 낭비한 시간을 깨달아",
            "나는 네가 내가 느끼는 방식을 느낄 수 없다고 느껴",
            "네가 바로 여기에 없으면 나는 망가질 거야",
            "",
            "내가 너에게서 떨어져 있을 때, 나는 그 어느 때보다 행복해",
            "나는 더 잘 설명할 수 있으면 좋겠어",
            "나는 그것이 사실이 아니었으면 좋겠어, 나에게 이유를 줘",
            "",
            "오, 나는 내가 절대 하지 않겠다고 말했던 같은 일을 해",
            "나는 네게 변하겠다고 말했어, 내가 절대 변할 수 없다는 걸 알고 있었는데도",
            "나는 넌만큼 좋은 사람을 찾을 수 없다는 걸 알아",
            "나는 네가 머물러주길 필요해, 네가 머물러주길 필요해, 헤이",
            "",
            "오, 나는 내가 절대 하지 않겠다고 말했던 같은 일을 해",
            "나는 네게 변하겠다고 말했어, 내가 절대 변할 수 없다는 걸 알고 있었는데도",
            "나는 넌만큼 좋은 사람을 찾을 수 없다는 걸 알아",
            "나는 네가 머물러주길 필요해, 네가 머물러주길 필요해, 헤이",
            "",
            "내가 너에게서 떨어져 있을 때, 나는 그 어느 때보다 행복해",
            "나는 더 잘 설명할 수 있으면 좋겠어",
            "나는 그것이 사실이 아니었으면 좋겠어, 나에게 이유를 줘",
            "",
            "오, 나는 내가 절대 하지 않겠다고 말했던 같은 일을 해",
            "나는 네게 변하겠다고 말했어, 내가 절대 변할 수 없다는 걸 알고 있었는데도",
            "나는 넌만큼 좋은 사람을 찾을 수 없다는 걸 알아",
            "나는 네가 머물러주길 필요해, 네가 머물러주길 필요해, 헤이",
            "",
            "나는 내가 절대 하지 않겠다고 말했던 같은 일을 해",
            "나는 네게 변하겠다고 말했어, 내가 절대 변할 수 없다는 걸 알고 있었는데도",
            "나는 넌만큼 좋은 사람을 찾을 수 없다는 걸 알아",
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

