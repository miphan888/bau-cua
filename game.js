/* Bau Cua — one iPad, the whole family.
   Stake is taken when a chip is placed. A hit of n faces returns the stake
   plus n times the stake, paid by the banker. A miss leaves the stake with the banker.
   Displayed win/loss is the change versus the purse at the start of the round. */
(function () {
  "use strict";

  var FACES = [
    { id: "nai", name: "Nai", face: "assets/face-nai.jpg", die: "assets/IMG_2906.png" },
    { id: "bau", name: "Bầu", face: "assets/face-bau.jpg", die: "assets/IMG_2905.png" },
    { id: "ga", name: "Gà", face: "assets/face-ga.jpg", die: "assets/IMG_2904.png" },
    { id: "ca", name: "Cá", face: "assets/face-ca.jpg", die: "assets/IMG_2903.png" },
    { id: "cua", name: "Cua", face: "assets/face-cua.jpg", die: "assets/IMG_2901.png" },
    { id: "tom", name: "Tôm", face: "assets/face-tom.jpg", die: "assets/IMG_2902.png" }
  ];
  var BOARD = ["nai", "bau", "ga", "ca", "cua", "tom"];
  var COLORS = ["#E23D3D", "#2B6FE8", "#1E9B4A", "#F08A14", "#8A4AD6", "#D63D86"];
  var SEATS = ["lotus", "fan", "lantern", "knot", "drum", "star"];
  var CHIPS = [1, 5, 10, 20, 50];
  var STARTS = [100, 200, 500];
  var KEY = "baucua-family-v1";
  var faceById = {};
  FACES.forEach(function (f) { faceById[f.id] = f; });

  /* ---------- Bilingual UI (Vietnamese by default, switch to English). Images stay Vietnamese. ---------- */
  var LANG_KEY = "baucua_lang_v1";
  var LANG = "vi";
  try { var _lang0 = localStorage.getItem(LANG_KEY); if (_lang0 === "en" || _lang0 === "vi") LANG = _lang0; } catch (e) {}
  var EN_FACE = { nai: "Deer", bau: "Gourd", ga: "Rooster", ca: "Fish", cua: "Crab", tom: "Shrimp" };

  var EN = {
    "Bầu Cua": "Bầu Cua",
    "Chơi tiếp": "Continue",
    "Ván mới": "New game",
    "Tham gia": "Join",
    "Có game đang mở · Tham gia": "Open game · Join",
    "Tìm game đang mở": "Find an open game",
    "Giữ để nói": "Hold to talk",
    "Khách": "Guest",
    "xin vào game": "wants to join",
    "Đồng ý": "Accept",
    "Từ chối": "Decline",
    "Tin nhắn thoại": "Voice notes",
    "Chưa bật phòng thoại": "Voice room off",
    "Bật": "Start",
    "Tắt": "Stop",
    "Giữ để ghi âm · kéo lên để hủy": "Hold to record · slide up to cancel",
    "Kéo lên để hủy": "Slide up to cancel",
    "Thả để hủy": "Release to cancel",
    "Tin nhắn chỉ lưu trong phiên chơi này.": "Notes are kept for this session only.",
    "Xoay ngang để chơi": "Rotate to play",
    "Bầu Cua cần màn hình ngang. Xoay điện thoại/tablet để chơi đúng bố cục.": "Bầu Cua needs a landscape screen. Rotate your phone or tablet for the right layout.",
    "Android: nút Toàn màn hình sẽ khoá ngang. iPhone/iPad: Safari không cho web tự xoay — hãy xoay máy (nhớ tắt khoá xoay), hoặc Thêm vào Màn hình chính để mở như app.": "Android: the Fullscreen button locks landscape. iPhone/iPad: Safari cannot rotate the page for you — rotate the device (turn off rotation lock), or Add to Home Screen to open it like an app.",
    "Toàn màn hình": "Fullscreen",
    "Chơi dọc": "Play portrait",

    "Ai cùng chơi?": "Who is playing?",
    "Chạm biểu tượng để đổi. Mỗi người một màu.": "Tap an icon to change it. One colour per player.",
    "+ Thêm người": "+ Add player",
    "Xu bắt đầu": "Starting coins",
    "Cách làm cái": "Banker mode",
    "Cùng làm cái": "Rotating banker",
    "Mỗi ván đổi một người lắc. Ai cũng được làm cái.": "The shaker changes each round. Everyone gets a turn.",
    "Máy làm cái": "House banker",
    "Cả nhà cùng đặt, máy trả thưởng. Hợp khi trẻ còn nhỏ.": "Everyone bets, the house pays. Good with small kids.",
    "Quay lại": "Back",
    "Bắt đầu": "Start",
    "Đổi biểu tượng": "Change icon",
    "Đổi màu": "Change colour",
    "Xóa": "Remove",

    "CÁI": "BANKER",
    "BẠN": "YOU",
    "Mở chén": "Open the bowl",
    "Đóng": "Close",
    "Phát": "Play",

    "Bàn chơi": "Table",
    "Người mới tham gia": "Add a player",
    "Đổi người làm cái": "Change banker",
    "Mượn xu": "Borrow coins",
    "Hoàn đồng vừa đặt": "Undo last bet",
    "Đặt giống ván trước": "Repeat last bet",
    "Cho tất cả thêm 50 xu": "Give everyone 50 coins",
    "Nhường cái": "Pass banker",
    "Bật đọc kết quả": "Turn result reading on",
    "Tắt đọc kết quả": "Turn result reading off",
    "Xem các ván": "Match history",
    "Cách chơi": "How to play",
    "Ván mới từ đầu": "Restart from scratch",
    "Xóa toàn bộ game…": "Erase the whole game…",
    "Về trang đầu": "Back to home",
    "Rời game": "Leave game",

    "Giọng đọc": "Voice",
    "Giọng vùng miền phụ thuộc giọng đã cài trên máy. Muốn Đà Nẵng, chọn giọng nữ miền Trung nếu có; kiểu đọc miền Trung chỉ đổi cách nói. Chạm một giọng để nghe thử.": "The accent depends on the voices installed on this device. For Da Nang, pick a central female voice if there is one; the Central style only changes the phrasing. Tap a voice to preview it.",
    "Tự động (ưu tiên giọng nữ)": "Auto (female preferred)",
    "Tự động": "Auto",
    "Miền Tây nhẹ nhàng": "Gentle South",
    "Miền Trung (Đà Nẵng)": "Central (Da Nang)",
    "Tự nhiên": "Natural",
    "Máy chưa có giọng tiếng Việt": "No Vietnamese voice on this device",

    "Đang có game khác mở": "Another game is open",
    "Một thiết bị khác đang giữ game trực tuyến. Bạn có thể vào game đó, hoặc chơi ngoại tuyến trên máy này.": "Another device is hosting the online game. You can join it, or play offline on this device.",
    "Chơi ngoại tuyến": "Play offline",
    "Vào game đó": "Join that game",
    "Tham gia game đang mở": "Join the open game",
    "Nhập tên của bạn để vào bàn. Không cần mã phòng.": "Enter your name to join. No room code needed.",
    "Tên của bạn": "Your name",
    "Hủy": "Cancel",

    "Phòng thoại": "Voice room",
    "Cả nhà mở cùng một mã phòng để nghe nhau. Máy đầu tiên bật sẽ giữ phòng; các máy khác vào cùng mã. Âm thanh truyền trực tiếp giữa các máy (WebRTC), không lưu trên máy chủ. Nên dùng cùng Wi-Fi.": "Everyone opens the same room code to hear each other. The first device keeps the room; the others join the same code. Audio goes directly between devices (WebRTC) and is not stored on a server. Use the same Wi-Fi.",
    "Mã mới": "New code",
    "Đang nghe phòng": "Listening to room",
    "· máy này giữ phòng. Chép mã gửi cho người khác.": "· this device hosts. Copy the code and share it.",
    "· đang vào phòng của máy khác. Chép mã gửi cho người khác.": "· joining another device's room. Copy the code and share it.",
    "Tắt phòng": "Turn room off",
    "Bật phòng thoại": "Start voice room",
    "Chép mã": "Copy code",
    "Chỉ chia sẻ âm thanh, chưa đồng bộ ván chơi. Nếu máy giữ phòng thoại thoát, bật lại phòng trên một máy. Trên iPhone, giữ trang mở để nghe tin mới.": "Audio only, the game itself is not synced. If the hosting device leaves, start the room again on another device. On iPhone, keep the page open to hear new notes.",
    "Chỉ chia sẻ âm thanh, chưa đồng bộ ván chơi. Nếu máy giữ phòng thoát, bật lại phòng trên một máy. Trên iPhone, giữ trang mở để nghe tin mới.": "Audio only, the game itself is not synced. If the hosting device leaves, start the room again on another device. On iPhone, keep the page open to hear new notes.",

    "Các ván đã chơi": "Match history",
    "Chưa có ván nào.": "No rounds yet.",
    "Chơi lại từ đầu?": "Start over?",
    "Xu và các ván đã chơi sẽ về mức ban đầu.": "Coins and match history go back to the start.",
    "Không": "No",
    "Chơi lại": "Restart",
    "Xóa toàn bộ game?": "Erase the whole game?",
    "Toàn bộ người chơi, xu, lịch sử ván, phòng thoại và cài đặt trên máy này sẽ bị xóa. Không thể hoàn tác.": "Every player, coin, match history, voice room and setting on this device will be erased. This cannot be undone.",
    "Xóa tất cả": "Erase all",
    "Đổi tên": "Rename",
    "Lưu": "Save",
    "Ai làm cái?": "Who is the banker?",
    "Chọn người cho mượn.": "Pick a lender.",

    "Mỗi người một màu và một túi xu. Xu này chỉ để chơi trong nhà.": "Each player gets a colour and a purse of coins. The coins are only for playing at home.",
    "Cả nhà thương lượng ai làm Cái. Vào ⋯ → Đổi người làm cái, trước lúc có xu trên bàn.": "The family agrees who is the Banker. Use ⋯ → Change banker before any coins are on the table.",
    "Cái lắc trước. Đĩa nằm giữa bàn, úp lại. Rồi mới đặt xu.": "The Banker shakes first. The bowl sits in the middle, face down. Then everyone bets.",
    "Mỗi lần chạm linh vật là thêm 1 đồng 1 đô, mỗi người một đống riêng. Chạm đống đồng của mình để bớt 1 đồng. Xong thì chạm vào cái tô để mở.": "Each tap on an animal adds one $1 coin; each player has their own pile. Tap your own pile to take one back. When done, tap the bowl to open it.",
    "Trùng 1 mặt: thắng đúng số xu đã đặt. Trùng 2: thắng gấp đôi. Trùng 3: thắng gấp ba. Không trùng: mất số xu đó.": "One match pays 1× your bet. Two matches pay 2×. Three matches pay 3×. No match loses the bet.",
    "Người mới vào giữa ván: vào ⋯ → Người mới tham gia, nhận đúng số xu ban đầu.": "Joining mid-game: use ⋯ → Add a player; they get the starting coins.",
    "Muốn nhắn nhau: vào ⋯ → Tin nhắn thoại, giữ micro để ghi, kéo lên để hủy.": "To leave a message: ⋯ → Voice notes, hold the mic to record, slide up to cancel.",
    "Hết xu thì vào ⋯ → Mượn xu. Có xu thì vào ⋯ → Trả nợ.": "Out of coins: ⋯ → Borrow coins. With coins: ⋯ → Repay.",
    "Máy chọn mặt ngẫu nhiên, không thiên vị ai.": "The dice are random and never favour anyone.",

    "Phòng game đang bật": "Game room on",
    "Mã phòng": "Room code",
    "Chưa có tin nhắn.": "No messages yet.",
    "Giữ nút micro để gửi lời nhắn.": "Hold the mic button to send a note.",
    "Đổi người gửi": "Change sender",
    "Bấm để nghe": "Tap to listen",

    "Đang chơi online — rời game để tắt phòng": "You are playing online — leave the game to turn the room off",
    "Đã tắt phòng thoại": "Voice room off",
    "Mã phòng cần ít nhất 4 ký tự": "Room code needs at least 4 characters",
    "Chưa tải được kết nối phòng": "Could not load the room connection",
    "Đã bật online · máy khác mở game để tham gia": "Online on · open the game on another device to join",
    "Không kết nối được online — kiểm tra mạng": "Cannot connect online — check your network",
    "Đã tắt nói chuyện": "Call ended",
    "Vào phòng thoại trước": "Start the voice room first",
    "Máy không hỗ trợ micro": "This device does not support a mic",
    "Cần quyền micro để nói chuyện": "Microphone permission is needed to talk",
    "Cuộc nói chuyện đã kết thúc": "The call has ended",
    "Máy không hỗ trợ nói chuyện": "This device cannot make calls",
    "Micro chưa thu được tiếng — kiểm tra quyền micro": "Mic is not picking up sound — check mic permission",
    "Đã kết nối nhưng chưa nhận tiếng — kiểm tra âm lượng máy kia": "Connected but no audio — check the other device's volume",
    "Chơi online để gửi tin nhắn thoại": "Play online to send voice notes",
    "Máy không hỗ trợ ghi âm": "This device cannot record audio",
    "Máy không ghi âm được": "Recording is not working on this device",
    "Ghi âm bị lỗi": "Recording failed",
    "Cần quyền micro để gửi tin nhắn thoại": "Microphone permission is needed to send a voice note",
    "Giữ lâu hơn để nói": "Hold a little longer to talk",
    "Chưa kết nối máy chủ game": "Not connected to the game server",
    "Đoạn ghi quá dài — nói ngắn hơn": "Recording too long — keep it shorter",
    "Đoạn ghi quá dài": "Recording too long",
    "Đã gửi tin nhắn thoại": "Voice note sent",
    "Không gửi được tin nhắn thoại": "Could not send the voice note",
    "Chủ game không phản hồi": "The host is not responding",
    "Đã có chủ game khác": "Another host is already running",
    "Chủ game đã rời": "The host left",
    "Đang bật online…": "Turning online on…",
    "Đang chơi ngoại tuyến": "Playing offline",
    "Chưa thấy game — thử lại sau": "No open game yet — try again",
    "Đang kết nối máy chủ game…": "Connecting to the game server…",
    "Chưa thấy game đang mở · nhờ máy chủ mở game trước": "No open game yet · ask the host to start one",
    "Nhập tên để tham gia": "Enter a name to join",
    "Chưa thấy game đang mở": "No open game yet",
    "Chủ game không phản hồi · thử lại": "The host is not responding · try again",
    "Đang vào game…": "Joining the game…",
    "Chủ game từ chối": "The host declined",
    "Chưa tới lúc đặt": "Not time to bet yet",
    "Bạn đang làm cái": "You are the banker",
    "Không đủ xu": "Not enough coins",
    "Không có đồng nào ở ô này": "No coins on this square",
    "Phòng chưa kết nối": "The room is not connected",
    "Không gửi được lên phòng thoại": "Could not send to the voice room",
    "Tin nhắn quá dài — ghi ngắn hơn": "Note too long — record less",
    "Đang nói chuyện — tắt trước khi nghe tin nhắn": "On a call — end it before playing notes",
    "Không phát được tin nhắn": "Could not play the note",
    "Đang nói chuyện — tắt trước khi gửi tin nhắn": "On a call — end it before sending a note",
    "Giữ nút micro để ghi": "Hold the mic button to record",
    "Không ghi âm được trên máy này": "Cannot record on this device",
    "Cần quyền micro để ghi âm": "Microphone permission is needed to record",
    "Chỉ chủ game đổi người": "Only the host can switch players",
    "Chỉ bỏ đồng của mình": "You can only remove your own coins",
    "Chưa có xu nào để hoàn": "No coins to undo",
    "Chờ chủ game mở chén": "Wait for the host to open the bowl",
    "Cần ít nhất 1 người": "At least 1 player is needed",
    "Cùng làm cái cần ít nhất 2 người": "Rotating banker needs at least 2 players",
    "Xóa xu trên bàn trước khi đổi cái": "Clear the coins on the table before changing banker",
    "Chỉ chủ game đổi cái": "Only the host can change the banker",
    "Không có ai còn xu để cho mượn": "No one has coins to lend",
    "Chỉ chủ game trả nợ": "Only the host can repay debts",
    "Đang kết nối…": "Connecting…",
    "Trọn bàn: đủ nội dung, hai bên là viền bàn": "Fit: the whole board, with felt on the sides",
    "Tràn viền: bàn phủ kín màn hình": "Fill: the board covers the screen",
    "Mỗi người được thêm 50 xu": "Everyone got 50 coins",
    "Nhường cái khi chưa ai đặt": "Pass the banker before anyone bets",
    "Bàn đã đủ 6 người": "The table already has 6 players",
    "Tên này đã có, chọn tên khác": "That name is taken — pick another",
    "Đã xóa toàn bộ game": "The whole game was erased",
    "Đã vào game": "Joined the game",
    "Đã tắt chơi online": "Online turned off",
    "Đã rời game": "Left the game",
    "Chủ game đã thay đổi": "The host changed",
    "Đang gửi…": "Sending…",
    "Đang ghi…": "Recording…",
  };

  var EN_RE = [
    [/^Bản (\d+)$/, "Version $1"],
    [/^nợ (\d+)$/, "owes $1"],
    [/^(\d+) xu$/, "$1 coins"],
    [/^(.+) · (\d+) xu$/, "$1 · $2 coins"],
    [/^(.+) · đang cái$/, "$1 · banker"],
    [/^(.+) · khách$/, "$1 · guest"],
    [/^(.+) · nữ$/, "$1 · female"],
    [/^Tin nhắn thoại · (\d+:\d+)$/, "Voice note · $1"],
    [/^Tin nhắn thoại · (\d+)$/, "Voice notes · $1"],
    [/^Ván (\d+)$/, "Round $1"],
    [/^Phòng (\S+) · chủ phòng$/, "Room $1 · hosting"],
    [/^Phòng (\S+) · đang nghe$/, "Room $1 · listening"],
    [/^Phòng (\S+) · đang kết nối$/, "Room $1 · connecting"],
    [/^Phòng thoại: Đang bật · (.+)$/, "Voice room: On · $1"],
    [/^Phòng thoại: Tắt$/, "Voice room: Off"],
    [/^Chơi online: Đang bật · (\d+) khách$/, function (m) { return "Online: On · " + m[1] + (Number(m[1]) === 1 ? " guest" : " guests"); }],
    [/^Chơi online: Đang kết nối…$/, "Online: Connecting…"],
    [/^Chơi online: Bật$/, "Online: Off"],
    [/^Chơi online: Tắt$/, "Online: Off"],
    [/^Âm thanh: Bật$/, "Sound: On"],
    [/^Âm thanh: Tắt$/, "Sound: Off"],
    [/^Giọng đọc: (.+)$/, "Voice: $1"],
    [/^Kiểu đọc: Miền Tây nhẹ nhàng$/, "Accent: Gentle South"],
    [/^Kiểu đọc: Miền Trung \(Đà Nẵng\)$/, "Accent: Central (Da Nang)"],
    [/^Kiểu đọc: Tự nhiên$/, "Accent: Natural"],
    [/^Kiểu đọc: (.+)$/, "Accent: $1"],
    [/^Kiểu bàn: Trọn bàn$/, "Table: Fit"],
    [/^Kiểu bàn: Tràn viền$/, "Table: Fill"],
    [/^Kiểu bàn: (.+)$/, "Table: $1"],
    [/^Trả nợ cho (.+)$/, "Repay $1"],
    [/^Xóa đồng của (.+)$/, "Clear $1's coins"],
    [/^Đổi tên (.+)$/, "Rename $1"],
    [/^Cho (.+) thêm 50 xu$/, "Give $1 50 coins"],
    [/^(.+) mượn xu$/, "$1 borrows coins"],
    [/^Mượn của (.+)$/, "Borrow from $1"],
    [/^Hết (\d+)$/, "All $1"],
    [/^Gửi: (.+)$/, "From: $1"],
    [/^Đang ghi… (\d+:\d+)$/, "Recording… $1"],
    [/^Đang ghi…$/, "Recording…"],
    [/^Đã vào game · (.+)$/, "Joined · $1"],
    [/^(.+) đã vào game$/, "$1 joined the game"],
    [/^(.+) đang làm cái, không đặt ván này$/, "$1 is banker — sits this round out"],
    [/^(.+) đang làm cái$/, "$1 is banker"],
    [/^(.+) không đủ xu$/, "$1 is out of coins"],
    [/^(.+) muốn nói chuyện(.*)$/, "$1 wants to talk$2"],
    [/^Nhà cái chỉ còn trả được (\d+) xu$/, "The banker can only pay $1 coins"],
    [/^Nhà cái không đủ xu để nhận cược này$/, "The banker does not have enough coins for this bet"],
    [/^Của (.+) — để họ tự bỏ$/, "$1's coins — let them remove them"],
    [/^Ván trước (.+) chưa đặt$/, "$1 did not bet last round"],
    [/^Không đặt hết được như ván trước$/, "Cannot repeat the whole last bet"],
    [/^(.+) được thêm (\d+) xu$/, "$1 got $2 coins"],
    [/^(.+) làm cái$/, "$1 is banker"],
    [/^(.+) mượn (\d+) xu của (.+)$/, "$1 borrowed $2 coins from $3"],
    [/^(.+) chưa có xu để trả$/, "$1 has no coins to repay"],
    [/^(.+) trả (\d+) xu cho (.+)$/, "$1 repaid $2 coins to $3"],
    [/^(.+) trả (\d+) xu$/, "$1 repaid $2 coins"],
    [/^(.+) đã tham gia với (\d+) xu$/, "$1 joined with $2 coins"],
    [/^Nhập tên để vào bàn\. Bạn nhận (\d+) xu như mọi người\.$/, "Enter a name to join. You get $1 coins like everyone else."],
    [/^Đã chép mã phòng (.+)$/, "Room code copied: $1"],
    [/^Mã phòng: (.+)$/, "Room code: $1"],
    [/^Đã bật phòng thoại (.+)$/, "Voice room on: $1"],
    [/^Mã phòng cần ít nhất (\d+) ký tự$/, "Room code needs at least $1 characters"]
  ];

  function langKey(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }

  function enOf(s) {
    var k = langKey(s);
    if (!k) return null;
    if (Object.prototype.hasOwnProperty.call(EN, k)) return EN[k];
    for (var i = 0; i < EN_RE.length; i++) {
      var m = k.match(EN_RE[i][0]);
      if (m) {
        var rep = EN_RE[i][1];
        if (typeof rep === "function") return rep(m);
        return k.replace(EN_RE[i][0], rep);
      }
    }
    return null;
  }
  function isEn() { return LANG === "en"; }
  function enFace(id) { return EN_FACE[id] || (faceById[id] ? faceById[id].name : id); }

  /* Translate the rendered DOM; originals are kept so switching back to VI is exact. */
  var LANG_PEND = 0;
  var LANG_OBS = null;
  var LANG_OBS_CFG = { childList: true, subtree: true, characterData: true };

  function langAttr(el, name, value) {
    var key = "data-vi-" + name;
    if (value === null) {
      if (el.hasAttribute(key)) {
        el.setAttribute(name, el.getAttribute(key));
        el.removeAttribute(key);
      }
      return;
    }
    var raw = el.getAttribute(name);
    var k = langKey(raw);
    if (!k) return;
    var en = enOf(k);
    if (en == null) return;
    if (!el.hasAttribute(key)) el.setAttribute(key, raw);
    el.setAttribute(name, en);
  }

  function trWalk(root) {
    if (!root) return;
    var nodes = [];
    try {
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var n;
      while ((n = w.nextNode())) nodes.push(n);
    } catch (e) { return; }
    nodes.forEach(function (t) {
      var p = t.parentNode;
      if (!p) return;
      var tag = (p.nodeName || "").toLowerCase();
      if (tag === "script" || tag === "style" || tag === "textarea") return;
      try { if (p.closest && p.closest("[data-no-i18n]")) return; } catch (e) {}
      var raw = t.nodeValue;
      var k = langKey(raw);
      if (!k) return;
      if (LANG === "en") {
        var en = enOf(k);
        if (en == null) return;
        if (t.__vi == null) t.__vi = raw;
        var lead = (raw.match(/^\s*/) || [""])[0];
        var trail = (raw.match(/\s*$/) || [""])[0];
        t.nodeValue = lead + en + trail;
      } else if (t.__vi != null) {
        t.nodeValue = t.__vi;
        t.__vi = null;
      }
    });
    var els = [];
    try { els = root.querySelectorAll("[placeholder],[title],[aria-label]"); } catch (e) {}
    Array.prototype.forEach.call(els, function (el) {
      ["placeholder", "title", "aria-label"].forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        langAttr(el, a, el.getAttribute(a));
      });
    });
  }

  function langApplyNow() {
    if (LANG_OBS) LANG_OBS.disconnect();
    try { trWalk(document.body); } catch (e) {}
    if (LANG_OBS) LANG_OBS.observe(document.body, LANG_OBS_CFG);
  }

  function langSchedule() {
    clearTimeout(LANG_PEND);
    LANG_PEND = setTimeout(function () {
      if (LANG !== "en") return;
      langApplyNow();
    }, 50);
  }

  try {
    if (window.MutationObserver) {
      LANG_OBS = new MutationObserver(function () {
        if (LANG !== "en") return;
        langSchedule();
      });
      LANG_OBS.observe(document.body, LANG_OBS_CFG);
    }
  } catch (e) {}

  function paintLangChip() {
    var b = $("langChip");
    if (!b) return;
    b.textContent = LANG === "en" ? "VI" : "EN";
    b.setAttribute("aria-label", LANG === "en" ? "Chuyển sang tiếng Việt" : "Switch to English");
    b.setAttribute("title", LANG === "en" ? "Tiếng Việt" : "English");
  }

  function setLang(next) {
    next = next === "en" ? "en" : "vi";
    if (next === LANG) return;
    closeModal();
    LANG = next;
    try { localStorage.setItem(LANG_KEY, LANG); } catch (e) {}
    document.documentElement.setAttribute("lang", LANG);
    paintLangChip();
    if ($("setup") && $("setup").classList.contains("on")) paintSetup();
    if ($("table") && $("table").classList.contains("on")) { paintPlayers(); paintBets(); }
    paintHome();
    updateCallBtn();
    langApplyNow();
    toast(LANG === "en" ? "Language: English" : "Ngôn ngữ: Tiếng Việt");
  }


  var state = null;
  var animating = false;
  var toastTimer = 0;
  var rotSkipped = false;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function uid() {
    return Math.random().toString(36).slice(2, 8);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function faceOf(id) { return faceById[id]; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function $(id) { return document.getElementById(id); }

  function seatOf(p, i) {
    if (p && SEATS.indexOf(p.seat) >= 0) return p.seat;
    var n = p && p.color != null ? p.color : (i || 0);
    return SEATS[n % SEATS.length];
  }
  function seatSrc(p, i) {
    return "assets/seats/" + seatOf(p, i) + ".svg";
  }
  function blankPlayer(i) {
    var names = ["Daddy", "Natalie", "Mommy", "Người 4", "Người 5", "Người 6"];
    return {
      id: uid(),
      name: names[i] || "Người " + (i + 1),
      color: i % COLORS.length,
      seat: SEATS[i % SEATS.length],
      coins: 200
    };
  }

  function fresh() {
    var players = [0, 1, 2].map(blankPlayer);
    players.forEach(function (p) { p.coins = 200; });
    return {
      players: players,
      banker: 0,
      mode: "rotate",
      rotateEach: false,
      debts: [],
      layout: [],
      startCoins: 200,
      chip: 10,
      active: 1,
      bets: {},
      log: [],
      phase: "bet",
      dice: [],
      round: 1,
      history: [],
      sound: true,
      speak: true,
      lastBets: {},
      result: null,
      voiceRoom: { code: "" }
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.players || !data.players.length) return null;
      data.players.forEach(function (p, i) { p.seat = seatOf(p, i); });
      if (!data.debts) data.debts = [];
      if (!data.layout) data.layout = [];
      if (!data.voiceRoom) data.voiceRoom = { code: "" };
      if (data.layout.length && data.layout[0].x == null) data.layout = [];
      return data;
    } catch (e) {
      return null;
    }
  }
  function save() {
    if (ONLINE.active && !ONLINE.host) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    if (ONLINE.host) onlineScheduleState();
  }

  function show(id) {
    document.querySelectorAll(".screen").forEach(function (s) {
      s.classList.toggle("on", s.id === id);
    });
    syncRotate();
    updateCallBtn();
    if (id === "home" && !ONLINE.active && !ONLINE.host && !ONLINE.claiming) onlineProbe();
  }
  function toast(msg) {
    if (LANG === "en") { var _en = enOf(msg); if (_en != null) msg = _en; }
    var el = $("toast");
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("on"); }, 2200);
  }

  function playerById(id) {
    for (var i = 0; i < state.players.length; i++) {
      if (state.players[i].id === id) return state.players[i];
    }
    return null;
  }
  function activePlayer() {
    return state.players[state.active] || state.players[0];
  }
  function banker() {
    if (state.mode === "house") return null;
    return state.players[state.banker] || null;
  }
  function isBankerIndex(i) {
    return state.mode === "rotate" && i === state.banker;
  }
  function totalStakes() {
    var n = 0;
    Object.keys(state.bets).forEach(function (id) {
      var b = state.bets[id] || {};
      Object.keys(b).forEach(function (f) { n += b[f] || 0; });
    });
    return n;
  }
  function coverRoom() {
    if (state.mode === "house") return Infinity;
    var b = banker();
    if (!b) return 0;
    return Math.floor(b.coins / 3) - totalStakes();
  }
  function mark(name) {
    var t = String(name || "").trim();
    if (t.length <= 3) return t;
    var parts = t.split(/\s+/);
    if (parts.length >= 2) return (parts[0].charAt(0) + parts[1].replace(/\D/g, "").charAt(0) || parts[1].charAt(0)).toUpperCase();
    return t.slice(0, 2);
  }

  function computePayout(players, bets, dice, bankerId, mode) {
    var count = {};
    dice.forEach(function (f) { count[f] = (count[f] || 0) + 1; });
    var credit = {};
    var display = {};
    players.forEach(function (p) { credit[p.id] = 0; display[p.id] = 0; });
    var wins = [];
    var profitOwed = 0;
    players.forEach(function (p) {
      var b = bets[p.id] || {};
      Object.keys(b).forEach(function (face) {
        var amt = b[face];
        var n = count[face] || 0;
        if (!n) display[p.id] -= amt;
        else {
          wins.push({ id: p.id, face: face, amt: amt, n: n, profit: amt * n });
          profitOwed += amt * n;
        }
      });
    });
    var scale = 1;
    var short = false;
    if (mode !== "house" && bankerId != null) {
      var bcoins = 0;
      players.forEach(function (p) { if (p.id === bankerId) bcoins = p.coins; });
      if (profitOwed > bcoins && profitOwed > 0) {
        scale = bcoins / profitOwed;
        short = true;
      }
    }
    var bankerDisplay = 0;
    players.forEach(function (p) {
      var b = bets[p.id] || {};
      Object.keys(b).forEach(function (face) {
        if (!(count[face] > 0)) bankerDisplay += b[face];
      });
    });
    wins.forEach(function (w) {
      var profit = Math.floor(w.profit * scale);
      credit[w.id] += w.amt + profit;
      display[w.id] += profit;
      bankerDisplay -= profit;
      w.paid = profit;
    });
    return { credit: credit, display: display, bankerDisplay: bankerDisplay, count: count, short: short, wins: wins };
  }

  function roll() {
    var q = new URLSearchParams(location.search).get("dice");
    if (q && !state._usedForce) {
      var parts = q.split(",");
      if (parts.length === 3 && parts.every(function (p) { return faceById[p]; })) {
        state._usedForce = true;
        return parts;
      }
    }
    var buf = new Uint32Array(3);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    return [0, 1, 2].map(function (i) { return FACES[buf[i] % 6].id; });
  }

  var Snd = {
    ctx: null,
    unlock: function () {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume();
    },
    beep: function (freq, t, dur, type, gain) {
      if (!state.sound || !this.ctx) return;
      var o = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      o.type = type || "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain || 0.06, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    },
    click: function () {
      if (!state.sound) return;
      this.unlock();
      var t = this.ctx.currentTime;
      this.beep(740, t, 0.05, "triangle", 0.04);
    },
    rattle: function () {
      if (!state.sound) return;
      this.unlock();
      var ctx = this.ctx;
      var dur = reduceMotion ? 0.2 : 1.15;
      var len = Math.floor(ctx.sampleRate * dur);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) {
        var env = Math.random() < 0.35 ? 1 : 0.15;
        data[i] = (Math.random() * 2 - 1) * env * (0.4 + 0.6 * Math.random());
      }
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 900;
      filter.Q.value = 0.7;
      var g = ctx.createGain();
      g.gain.value = 0.18;
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start();
    },
    clink: function () {
      if (!state.sound) return;
      this.unlock();
      var t = this.ctx.currentTime;
      this.beep(520, t, 0.12, "sine", 0.05);
      this.beep(780, t + 0.05, 0.16, "triangle", 0.04);
    },
    win: function () {
      if (!state.sound) return;
      this.unlock();
      var t = this.ctx.currentTime;
      [523, 659, 784, 1046].forEach(function (f, i) {
        Snd.beep(f, t + i * 0.09, 0.16, "sine", 0.05);
      });
    },
    big: function () {
      if (!state.sound) return;
      this.unlock();
      var t = this.ctx.currentTime;
      [523, 659, 784, 1046, 784, 1174].forEach(function (f, i) {
        Snd.beep(f, t + i * 0.1, 0.2, "triangle", 0.06);
      });
    },
    lose: function () {
      if (!state.sound) return;
      this.unlock();
      var t = this.ctx.currentTime;
      this.beep(392, t, 0.14, "sine", 0.035);
      this.beep(311, t + 0.1, 0.2, "sine", 0.03);
    }
  };

  function viVoices() {
    if (!window.speechSynthesis) return [];
    return (speechSynthesis.getVoices() || []).filter(function (v) { return /^vi/i.test(v.lang || ""); });
  }

  function pickViVoice() {
    var vs = viVoices();
    if (!vs.length) return null;
    if (state.voiceName) {
      for (var i = 0; i < vs.length; i++) if (vs[i].name === state.voiceName) return vs[i];
    }
    function score(v) {
      var n = (v.name || "").toLowerCase();
      var s = 0;
      if (/hoaimy|hoài my|linh|mai|thảo|thao|lan|hương|huong|ngọc|ngoc|female|nữ|nu /.test(n)) s += 8;
      if (/natural|neural|enhanced|premium/.test(n)) s += 4;
      if (/google/.test(n)) s += 2;
      if (/male|nam minh|minh\b|\ban\b/.test(n)) s -= 8;
      if (v.localService) s += 1;
      return s;
    }
    return vs.slice().sort(function (a, b) { return score(b) - score(a); })[0];
  }

  function say(phrase, force) {
    if (!window.speechSynthesis) return;
    if (!state.speak && !force) return;
    var style = state.voiceStyle || "south";
    var u = new SpeechSynthesisUtterance(phrase);
    u.lang = "vi-VN";
    u.rate = style === "natural" ? 0.94 : style === "central" ? 0.9 : 0.86;
    u.pitch = style === "natural" ? 1.02 : style === "central" ? 1.1 : 1.08;
    u.volume = 0.95;
    var vi = pickViVoice();
    if (!vi) return;
    if (/male|nam minh|\ban\b/i.test(vi.name || "")) {
      u.pitch += 0.06;
      u.rate -= 0.02;
    }
    u.voice = vi;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  function voiceStyleLabel() {
    var s = state.voiceStyle || "south";
    if (s === "central") return "Miền Trung (Đà Nẵng)";
    if (s === "natural") return "Tự nhiên";
    return "Miền Tây nhẹ nhàng";
  }

  function voicePreview() {
    var s = state.voiceStyle || "south";
    if (s === "central") return "Dạ, kết quả là... Gà, Nai, Tôm nghe.";
    if (s === "natural") return "Kết quả: Gà, Nai, Tôm";
    return "Dạ, kết quả là... Gà, Nai, Tôm nghen.";
  }

  function speak(dice) {
    if (!state.speak || !window.speechSynthesis) return;
    var names = dice.map(function (id) { return faceOf(id).name; });
    var counts = {};
    dice.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    var triple = Object.keys(counts).some(function (k) { return counts[k] === 3; });
    var style = state.voiceStyle || "south";
    var phrase;
    if (style === "central") {
      phrase = triple ? "Dạ, ba con " + names[0] + " nghe." : "Dạ, kết quả là... " + names.join(", ") + " nghe.";
    } else if (style === "natural") {
      phrase = triple ? "Ba con " + names[0] + "." : "Kết quả: " + names.join(", ");
    } else {
      phrase = triple ? "Dạ, ba con " + names[0] + " nghen." : "Dạ, kết quả là... " + names.join(", ") + " nghen.";
    }
    say(phrase, false);
  }

  var VN = {
    open: false, notes: [], senderId: null, holding: false, pointerY: 0,
    rec: null, stream: null, chunks: [], start: 0, timer: null, meter: null,
    analyser: null, actx: null, wave: [], cancel: false, audio: null, playingId: null
  };

  var ROOM = {
    code: "", on: false, host: false, peer: null, conn: null, conns: [],
    clientId: "", seen: {}, retry: null, audio: null, unlocked: false,
    status: "off", joinFails: 0, claimOnly: false,
    call: {
      on: false, ready: false, connected: false, ctx: null, local: null, localSrc: null,
      calls: [], mixes: {}, guestSrc: {}, remoteSrc: null, retry: null, callTimer: null,
      fakeCtx: null, fakeOsc: null
    }
  };
  var LIVE_CODE = "LIVE";
  var GUEST_KEY = "baucua_guest_name";
  var ONLINE = {
    game: false, host: false, active: false, me: null, peers: {}, requests: [],
    probePeer: null, probeConn: null, available: false, pending: false,
    retry: null, stateTimer: null, stopping: false, claiming: false, autoPrompted: false,
    netToastAt: 0, hostId: null, transport: "mqtt", pendingTimer: null, pendingToken: null
  };
  var GAME_VERSION = "65";
  var MQ_BROKER = "wss://broker.emqx.io:8084/mqtt";
  var MQ_BASE = "baucua/v2/live";
  try {
    var _mb = new URLSearchParams(location.search).get("mqbase");
    if (_mb && /^baucua\/[a-z0-9\/_-]+$/i.test(_mb)) MQ_BASE = _mb;
  } catch (e) {}
  var MQ_TOPICS = {
    host: MQ_BASE + "/host",
    join: MQ_BASE + "/join",
    state: MQ_BASE + "/state",
    act: MQ_BASE + "/act",
    will: MQ_BASE + "/will"
  };
  var MQ = {
    client: null, id: "", connecting: false, connected: false,
    role: "none", hostId: "", hostAt: 0, hostLive: false,
    hostTimer: null, checkTimer: null, pendingHost: false, netToastAt: 0
  };
  function mqttTopicTo(gid) { return MQ_BASE + "/to/" + gid; }
  function rtcTopic(id) { return MQ_BASE + "/rtc/" + id; }
  var MQ_VOICE = MQ_BASE + "/voice";
  var MQ_CALL = MQ_BASE + "/call";
  var RTC = {
    on: false, local: null, peers: {}, iceQ: {}, ids: [], onIds: {},
    connected: false, helloTimer: null, rosterTimer: null, unlockEl: null,
    meterEl: null, meterCtx: null, meterLocal: null, meterRem: {}, meterSeq: {},
    meterTimer: null, meterStartAt: 0, micWarned: false, remWarned: false,
    lastMicAt: 0, lastRemAt: 0
  };
  var PEER_CFG = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
      { urls: "turn:openrelay.metered.ca:80", username: "openrelayproject", credential: "openrelayproject" },
      { urls: "turn:openrelay.metered.ca:443", username: "openrelayproject", credential: "openrelayproject" },
      { urls: "turn:openrelay.metered.ca:443?transport=tcp", username: "openrelayproject", credential: "openrelayproject" }
    ]
  };
  var vnToastTimer = 0;

  function roomCodeClean(v) {
    return String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  }
  function roomNewCode() {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var s = "";
    for (var i = 0; i < 6; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    return s;
  }
  function roomHostId() { return "baucuaV1" + ROOM.code + "HOST"; }
  function roomSavedCode() {
    if (ROOM.code) return ROOM.code;
    if (state && state.voiceRoom) return roomCodeClean(state.voiceRoom.code);
    return "";
  }

  function vnRenderRoom() {
    var bar = $("vnRoomBar");
    if (!bar) return;
    bar.classList.toggle("on", !!ROOM.on || (ONLINE.game && ONLINE.active) || (ONLINE.game && ONLINE.host));
    var txt = $("vnRoomTxt");
    var btn = $("vnRoomBtn");
    if (!txt || !btn) return;
    if (ONLINE.game) {
      txt.textContent = "Phòng game đang bật";
      btn.hidden = true;
    } else {
      btn.hidden = false;
      if (ROOM.on) {
        txt.textContent = "Phòng " + ROOM.code + (ROOM.status === "on" ? (ROOM.host ? " · chủ phòng" : " · đang nghe") : " · đang kết nối");
        btn.textContent = "Tắt";
      } else {
        txt.textContent = "Chưa bật phòng thoại";
        btn.textContent = "Bật";
      }
    }
    updateCallBtn();
  }

  function roomSilentUrl() {
    try {
      var n = 1600;
      var buf = new ArrayBuffer(44 + n);
      var v = new DataView(buf);
      function ws(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
      ws(0, "RIFF"); v.setUint32(4, 36 + n, true); ws(8, "WAVEfmt ");
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
      ws(36, "data"); v.setUint32(40, n, true);
      var u8 = new Uint8Array(buf);
      for (var i = 44; i < u8.length; i++) u8[i] = 128;
      return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
    } catch (e) { return ""; }
  }

  function roomUnlockAudio() {
    try {
      if (!ROOM.audio) {
        ROOM.audio = new Audio();
        ROOM.audio.preload = "auto";
        ROOM.audio.setAttribute("playsinline", "");
      }
      if (!ROOM.unlocked) {
        ROOM.audio.src = ROOM.silent || (ROOM.silent = roomSilentUrl());
        var p = ROOM.audio.play();
        var done = function () {
          ROOM.unlocked = true;
          try { ROOM.audio.pause(); ROOM.audio.currentTime = 0; } catch (e) {}
        };
        if (p && p.then) p.then(done).catch(function () {});
        else done();
      }
    } catch (e) {}
  }

  function roomDropPeer() {
    callStop(true);
    if (ROOM.conn) { try { ROOM.conn.close(); } catch (e) {} }
    ROOM.conn = null;
    ROOM.conns.forEach(function (c) { try { c.close(); } catch (e) {} });
    ROOM.conns = [];
    if (ROOM.peer) { try { ROOM.peer.destroy(); } catch (e) {} }
    ROOM.peer = null;
  }

  function roomOff(silent) {
    if (ONLINE.game && (ONLINE.host || ONLINE.active) && !ONLINE.stopping) {
      toast("Đang chơi online — rời game để tắt phòng");
      return;
    }
    ROOM.on = false;
    ROOM.host = false;
    ROOM.status = "off";
    clearTimeout(ROOM.retry);
    ROOM.retry = null;
    roomDropPeer();
    if (ROOM.audio) { try { ROOM.audio.pause(); } catch (e) {} }
    vnRenderRoom();
    if (!silent) toast("Đã tắt phòng thoại");
  }

  function roomOn(code) {
    code = roomCodeClean(code);
    if (code.length < 4) { toast("Mã phòng cần ít nhất 4 ký tự"); return false; }
    if (!window.Peer) { toast("Chưa tải được kết nối phòng"); return false; }
    roomOff(true);
    ROOM.code = code;
    ROOM.on = true;
    ROOM.status = "wait";
    ROOM.clientId = uid();
    ROOM.seen = {};
    ROOM.joinFails = 0;
    if (!state.voiceRoom) state.voiceRoom = { code: "" };
    state.voiceRoom.code = code;
    save();
    roomUnlockAudio();
    vnRenderRoom();
    roomHost();
    return true;
  }

  function roomRetryHost() {
    if (!ROOM.on) return;
    clearTimeout(ROOM.retry);
    ROOM.status = "wait";
    vnRenderRoom();
    ROOM.retry = setTimeout(function () { if (ROOM.on) roomHost(); }, 8000);
  }

  function roomRetryJoin() {
    if (!ROOM.on) return;
    clearTimeout(ROOM.retry);
    ROOM.status = "wait";
    vnRenderRoom();
    ROOM.retry = setTimeout(function () { if (ROOM.on) roomJoin(); }, 3000);
  }

  function roomHost() {
    if (!ROOM.on) return;
    roomDropPeer();
    ROOM.host = false;
    ROOM.status = "wait";
    vnRenderRoom();
    var p;
    try { p = new Peer(roomHostId(), { debug: 1, config: PEER_CFG }); } catch (e) { roomRetryHost(); return; }
    ROOM.peer = p;
    p.on("open", function () {
      if (ROOM.peer !== p || !ROOM.on) return;
      ROOM.host = true;
      ROOM.status = "on";
      if (ROOM.claimOnly) {
        ROOM.claimOnly = false;
        ONLINE.claiming = false;
        ONLINE.host = true;
        ONLINE.game = true;
        updateCallBtn();
        toast("Đã bật online · máy khác mở game để tham gia");
      }
      vnRenderRoom();
    });
    p.on("connection", function (conn) {
      if (ROOM.peer !== p || !ROOM.on) { try { conn.close(); } catch (e) {} return; }
      roomAccept(conn);
    });
    p.on("call", function (call) { callHostIncoming(call); });
    p.on("error", function (err) {
      if (ROOM.peer !== p || !ROOM.on) return;
      if (err && err.type === "unavailable-id") {
        try { p.destroy(); } catch (e) {}
        if (ROOM.peer === p) ROOM.peer = null;
        if (ROOM.claimOnly) { ROOM.claimOnly = false; onlineHostBusy(); return; }
        roomJoin();
        return;
      }
      if (ONLINE.claiming || ONLINE.host) {
        if (!ONLINE.netToastAt || Date.now() - ONLINE.netToastAt > 15000) {
          ONLINE.netToastAt = Date.now();
          toast("Không kết nối được online — kiểm tra mạng");
        }
      }
      roomRetryHost();
    });
    p.on("disconnected", function () {
      if (ROOM.peer !== p || !ROOM.on) return;
      ROOM.status = "wait";
      vnRenderRoom();
      try { p.reconnect(); } catch (e) {}
    });
  }

  function roomJoin() {
    if (!ROOM.on) return;
    roomDropPeer();
    ROOM.host = false;
    ROOM.status = "wait";
    vnRenderRoom();
    var p;
    try { p = new Peer(undefined, { debug: 1, config: PEER_CFG }); } catch (e) { roomRetryJoin(); return; }
    ROOM.peer = p;
    p.on("open", function () {
      if (ROOM.peer !== p || !ROOM.on) return;
      roomConnectHost();
    });
    p.on("error", function (err) {
      if (ROOM.peer !== p || !ROOM.on) return;
      if (err && err.type === "peer-unavailable") {
        ROOM.joinFails = (ROOM.joinFails || 0) + 1;
        if (ROOM.joinFails >= 3) {
          ROOM.joinFails = 0;
          roomHost();
        } else roomRetryJoin();
        return;
      }
      roomRetryJoin();
    });
    p.on("disconnected", function () {
      if (ROOM.peer !== p || !ROOM.on) return;
      ROOM.status = "wait";
      vnRenderRoom();
      try { p.reconnect(); } catch (e) {}
    });
  }

  function roomConnectHost() {
    var p = ROOM.peer;
    if (!p || !ROOM.on) return;
    var conn;
    try { conn = p.connect(roomHostId(), { reliable: true, serialization: "binary" }); } catch (e) { roomRetryJoin(); return; }
    ROOM.conn = conn;
    ROOM.conns = [conn];
    conn.on("open", function () {
      if (ROOM.conn !== conn || !ROOM.on) return;
      ROOM.joinFails = 0;
      ROOM.status = "on";
      vnRenderRoom();
    });
    conn.on("data", function (data) {
      if (ROOM.conn !== conn) return;
      roomHandle(data, null);
    });
    conn.on("close", function () {
      if (ROOM.conn !== conn) return;
      ROOM.conn = null;
      ROOM.conns = [];
      ROOM.status = "wait";
      vnRenderRoom();
      callStop(true);
      roomRetryJoin();
    });
    conn.on("error", function () {});
  }

  function roomAccept(conn) {
    conn.on("open", function () {
      if (!ROOM.on) { try { conn.close(); } catch (e) {} return; }
      if (ROOM.conns.indexOf(conn) < 0) ROOM.conns.push(conn);
      ROOM.host = true;
      ROOM.status = "on";
      vnRenderRoom();
    });
    conn.on("data", function (data) { roomHandle(data, conn); });
    conn.on("close", function () {
      ROOM.conns = ROOM.conns.filter(function (c) { return c !== conn; });
      ONLINE.requests = ONLINE.requests.filter(function (r) { return r.peer !== conn.peer; });
      if (ONLINE.requests.length) showJoinBar(); else hideJoinBar();
      onlineDropPeer(conn.peer);
      callDropGuest(conn.peer);
      if (!ROOM.conns.length && ROOM.call.on) callStop(true);
      vnRenderRoom();
    });
    conn.on("error", function () {});
  }

  function roomHandle(data, src) {
    if (!data) return;
    if (data.t === "join" || data.t === "gbet" || data.t === "gtake" || data.t === "leave" ||
        data.t === "welcome" || data.t === "deny" || data.t === "gstate") {
      onlineMessage(data, src);
      return;
    }
    if (data.t !== "voice" || !data.id || !data.buf) return;
    if (ONLINE.game && ROOM.host && src && !ONLINE.peers[src.peer]) return;
    if (ONLINE.game && ROOM.host && !src) return;
    if (data.buf.byteLength && data.buf.byteLength > 3 * 1024 * 1024) return;
    if (ROOM.seen[data.id]) return;
    ROOM.seen[data.id] = 1;
    if (ROOM.host && src) {
      ROOM.conns.forEach(function (c) {
        if (c === src || !c.open) return;
        if (ONLINE.game && !ONLINE.peers[c.peer]) return;
        try {
          c.send({
            t: data.t, id: data.id, from: data.from, dur: data.dur,
            seat: data.seat, color: data.color, wave: data.wave,
            mime: data.mime, buf: data.buf.slice(0)
          });
        } catch (e) {}
      });
    }
    roomAddNote(data);
  }

  function roomAddNote(msg) {
    var name = String(msg.from || "Khách").slice(0, 24);
    var dur = Math.max(0.5, Math.min(60, Number(msg.dur) || 0));
    var wave = [];
    if (Array.isArray(msg.wave)) {
      wave = msg.wave.slice(0, 60).map(Number).filter(function (v) { return !isNaN(v); });
    }
    var seat = SEATS.indexOf(msg.seat) >= 0 ? msg.seat : SEATS[0];
    var blob;
    try { blob = new Blob([msg.buf], { type: String(msg.mime || "audio/webm") }); } catch (e) { return; }
    var note = {
      id: "r" + msg.id,
      playerId: "",
      fromName: name,
      fromSeat: seat,
      fromColor: Number(msg.color) || 0,
      url: URL.createObjectURL(blob),
      dur: dur,
      wave: wave,
      at: Date.now(),
      remote: true
    };
    VN.notes.push(note);
    if (VN.notes.length > 40) {
      var old = VN.notes.shift();
      try { URL.revokeObjectURL(old.url); } catch (e) {}
    }
    vnRender();
    roomAutoPlay(note);
  }

  function callIsOn() { return ONLINE.game ? RTC.on : ROOM.call.on; }
  function callIsConnected() { return ONLINE.game ? RTC.connected : ROOM.call.connected; }

  function updateCallBtn() {
    var btn = $("callBtn");
    if (!btn) return;
    var has = ONLINE.game && (ONLINE.host ? Object.keys(ONLINE.peers).length > 0 : !!ONLINE.active);
    btn.hidden = !has;
    btn.classList.toggle("rec", !!CLIP.rec);
    btn.setAttribute("aria-label", LANG === "en"
      ? (CLIP.rec ? "Recording — release to send" : "Hold to talk")
      : (CLIP.rec ? "Đang ghi — thả để gửi" : "Giữ để nói"));
    var txt = $("callTxt");
    if (!txt) return;
    if (LANG === "en") {
      if (CLIP.sending) txt.textContent = "Sending…";
      else if (CLIP.rec) txt.textContent = "Recording… " + clipClock((Date.now() - CLIP.t0) / 1000);
      else txt.textContent = "Hold to talk";
    } else {
      if (CLIP.sending) txt.textContent = "Đang gửi…";
      else if (CLIP.rec) txt.textContent = "Đang ghi… " + clipClock((Date.now() - CLIP.t0) / 1000);
      else txt.textContent = "Giữ để nói";
    }
  }

  function callStop(silent) {
    var was = ROOM.call.on;
    ROOM.call.on = false;
    ROOM.call.ready = false;
    ROOM.call.connected = false;
    clearTimeout(ROOM.call.retry);
    ROOM.call.retry = null;
    clearTimeout(ROOM.call.callTimer);
    ROOM.call.callTimer = null;
    ROOM.call.calls.forEach(function (c) { try { c.close(); } catch (e) {} });
    ROOM.call.calls = [];
    if (ROOM.call.local) {
      ROOM.call.local.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      ROOM.call.local = null;
    }
    if (ROOM.call.fakeOsc) { try { ROOM.call.fakeOsc.stop(); } catch (e) {} ROOM.call.fakeOsc = null; }
    if (ROOM.call.fakeCtx) { try { ROOM.call.fakeCtx.close(); } catch (e) {} ROOM.call.fakeCtx = null; }
    if (ROOM.call.ctx) { try { ROOM.call.ctx.close(); } catch (e) {} ROOM.call.ctx = null; }
    ROOM.call.localSrc = null;
    ROOM.call.mixes = {};
    ROOM.call.guestSrc = {};
    ROOM.call.remoteSrc = null;
    updateCallBtn();
    if (was && !silent) toast("Đã tắt nói chuyện");
  }

  function callEnsureCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!ROOM.call.ctx) ROOM.call.ctx = new AC();
    if (ROOM.call.ctx.state === "suspended") ROOM.call.ctx.resume();
    return ROOM.call.ctx;
  }

  function callMic() {
    if (window.__FAKE_MIC) {
      try {
        var ctx = new AudioContext();
        if (ctx.state === "suspended") ctx.resume();
        var osc = ctx.createOscillator();
        var dest = ctx.createMediaStreamDestination();
        osc.type = "sine";
        osc.frequency.value = 420 + Math.random() * 200;
        osc.connect(dest);
        osc.start();
        ROOM.call.fakeCtx = ctx;
        ROOM.call.fakeOsc = osc;
        return Promise.resolve(dest.stream);
      } catch (e) { return Promise.reject(e); }
    }
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    });
  }

  function callStart() {
    if (ONLINE.game) { callOnlineToggle(); return; }
    if (!ROOM.on) { toast("Vào phòng thoại trước"); return; }
    if (ROOM.call.on) { callStop(false); return; }
    if (!window.__FAKE_MIC && (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)) {
      toast("Máy không hỗ trợ micro");
      return;
    }
    ROOM.call.on = true;
    ROOM.call.ready = false;
    ROOM.call.connected = false;
    ROOM.call.calls = [];
    ROOM.call.mixes = {};
    ROOM.call.guestSrc = {};
    ROOM.call.remoteSrc = null;
    ROOM.call.retry = null;
    clearTimeout(ROOM.call.callTimer);
    ROOM.call.callTimer = null;
    updateCallBtn();
    vnStopAudio();
    callEnsureCtx();
    callMic().then(function (stream) {
      if (!ROOM.call.on) {
        stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
        return;
      }
      ROOM.call.local = stream;
      if (ROOM.host) {
        ROOM.call.localSrc = callEnsureCtx().createMediaStreamSource(stream);
        ROOM.call.ready = true;
        updateCallBtn();
      } else {
        callGuestConnect();
      }
    }).catch(function () {
      callStop(true);
      toast("Cần quyền micro để nói chuyện");
    });
  }

  function callGuestRetry() {
    if (!ROOM.call.on || ROOM.host) return;
    clearTimeout(ROOM.call.retry);
    clearTimeout(ROOM.call.callTimer);
    ROOM.call.callTimer = null;
    ROOM.call.retry = setTimeout(function () {
      if (ROOM.call.on && !ROOM.host) callGuestConnect();
    }, 2500);
    updateCallBtn();
  }

  function callGuestConnect() {
    if (!ROOM.call.on || ROOM.host || !ROOM.call.local) return;
    var p = ROOM.peer;
    if (!p || !ROOM.conn || !ROOM.conn.open) { callGuestRetry(); return; }
    clearTimeout(ROOM.call.callTimer);
    ROOM.call.callTimer = null;
    ROOM.call.calls.forEach(function (c) { try { c.close(); } catch (e) {} });
    ROOM.call.calls = [];
    var call;
    try { call = p.call(roomHostId(), ROOM.call.local); } catch (e) { callGuestRetry(); return; }
    if (!call) { callGuestRetry(); return; }
    ROOM.call.calls = [call];
    ROOM.call.callTimer = setTimeout(function () {
      if (!ROOM.call.on || ROOM.call.connected) return;
      ROOM.call.calls.forEach(function (c) { try { c.close(); } catch (e) {} });
      ROOM.call.calls = [];
      callGuestRetry();
    }, 4000);
    call.on("stream", function (stream) {
      if (!ROOM.call.on) return;
      clearTimeout(ROOM.call.callTimer);
      ROOM.call.callTimer = null;
      ROOM.call.connected = true;
      var ctx = callEnsureCtx();
      if (ROOM.call.remoteSrc) { try { ROOM.call.remoteSrc.disconnect(); } catch (e) {} }
      ROOM.call.remoteSrc = ctx.createMediaStreamSource(stream);
      ROOM.call.remoteSrc.connect(ctx.destination);
      updateCallBtn();
    });
    call.on("close", function () {
      clearTimeout(ROOM.call.callTimer);
      ROOM.call.callTimer = null;
      if (!ROOM.call.on) return;
      if (ROOM.call.connected) {
        callStop(true);
        toast("Cuộc nói chuyện đã kết thúc");
      } else {
        callGuestRetry();
      }
    });
    call.on("error", function () {
      clearTimeout(ROOM.call.callTimer);
      ROOM.call.callTimer = null;
      if (!ROOM.call.on) return;
      if (!ROOM.call.connected) callGuestRetry();
    });
    updateCallBtn();
  }

  function callHostIncoming(call) {
    if (!ROOM.call.on || !ROOM.call.ready || !ROOM.call.ctx) {
      try { call.close(); } catch (e) {}
      return;
    }
    if (ONLINE.game && ONLINE.host && !ONLINE.peers[call.peer]) { try { call.close(); } catch (e) {} return; }
    var known = ROOM.conns.some(function (c) { return c.peer === call.peer && c.open; });
    if (!known) { try { call.close(); } catch (e) {} return; }
    var mix = callMix(call.peer);
    ROOM.call.calls.push(call);
    try {
      call.answer(mix.dest.stream);
    } catch (e) {
      try { call.close(); } catch (err) {}
      callDropGuest(call.peer);
      return;
    }
    call.on("stream", function (stream) { callAddGuest(call.peer, stream); });
    call.on("close", function () { callDropGuest(call.peer); });
    call.on("error", function () { callDropGuest(call.peer); });
  }

  function callMix(peer) {
    var ctx = ROOM.call.ctx;
    var m = ROOM.call.mixes[peer];
    if (!m) {
      m = { dest: ctx.createMediaStreamDestination(), conns: {} };
      ROOM.call.mixes[peer] = m;
    }
    rebuildMix(peer);
    return m;
  }

  function rebuildMix(peer) {
    var m = ROOM.call.mixes[peer];
    if (!m || !ROOM.call.ctx) return;
    Object.keys(m.conns).forEach(function (k) {
      try { m.conns[k].disconnect(m.dest); } catch (e) {}
    });
    m.conns = {};
    if (ROOM.call.localSrc) {
      ROOM.call.localSrc.connect(m.dest);
      m.conns.local = ROOM.call.localSrc;
    }
    Object.keys(ROOM.call.guestSrc).forEach(function (gid) {
      if (gid === peer) return;
      ROOM.call.guestSrc[gid].connect(m.dest);
      m.conns[gid] = ROOM.call.guestSrc[gid];
    });
  }

  function callAddGuest(peer, stream) {
    if (!ROOM.call.on || !ROOM.call.ctx) return;
    if (ROOM.call.guestSrc[peer]) return;
    var src = ROOM.call.ctx.createMediaStreamSource(stream);
    ROOM.call.guestSrc[peer] = src;
    src.connect(ROOM.call.ctx.destination);
    Object.keys(ROOM.call.mixes).forEach(function (id) { rebuildMix(id); });
    updateCallBtn();
  }

  function callDropGuest(peer) {
    var src = ROOM.call.guestSrc[peer];
    if (src) {
      try { src.disconnect(); } catch (e) {}
      delete ROOM.call.guestSrc[peer];
    }
    if (ROOM.call.mixes[peer]) {
      try { ROOM.call.mixes[peer].dest.disconnect(); } catch (e) {}
      delete ROOM.call.mixes[peer];
    }
    ROOM.call.calls.forEach(function (c) {
      if (c.peer === peer) { try { c.close(); } catch (e) {} }
    });
    ROOM.call.calls = ROOM.call.calls.filter(function (c) { return c.peer !== peer; });
    Object.keys(ROOM.call.mixes).forEach(function (id) { rebuildMix(id); });
    updateCallBtn();
  }

  function rtcPcConfig() {
    return { iceServers: (PEER_CFG && PEER_CFG.iceServers) || [] };
  }

  function rtcPublish(to, msg) {
    if (!to || !MQ.connected) return false;
    msg.from = MQ.id;
    return mqttPublish(rtcTopic(to), msg);
  }

  function rtcCallPublish(msg) {
    if (!MQ.connected) return false;
    msg.from = MQ.id;
    return mqttPublish(MQ_CALL, msg);
  }

  function rtcApplyIce(peer, cand) {
    if (!cand) return;
    var o = RTC.peers[peer];
    if (!o || !o.pc.remoteDescription) {
      (RTC.iceQ[peer] = RTC.iceQ[peer] || []).push(cand);
      return;
    }
    try { o.pc.addIceCandidate(cand).catch(function () {}); } catch (e) {}
  }

  function rtcFlushIce(peer) {
    var q = RTC.iceQ[peer];
    var o = RTC.peers[peer];
    if (!q || !o || !o.pc.remoteDescription) return;
    q.forEach(function (c) { try { o.pc.addIceCandidate(c).catch(function () {}); } catch (e) {} });
    delete RTC.iceQ[peer];
  }

  function rtcNewPeer(peer) {
    var pc;
    try { pc = new RTCPeerConnection(rtcPcConfig()); } catch (e) { return null; }
    var o = { pc: pc, audio: null, at: Date.now() };
    RTC.peers[peer] = o;
    pc.onicecandidate = function (e) {
      if (e.candidate && RTC.on) rtcPublish(peer, { t: "m-ice", cand: e.candidate });
    };
    pc.ontrack = function (e) {
      var stream = e.streams[0] || new MediaStream([e.track]);
      if (!o.audio) {
        o.audio = document.createElement("audio");
        o.audio.autoplay = true;
        o.audio.playsInline = true;
        o.audio.setAttribute("playsinline", "");
        o.audio.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;left:-10px;bottom:0;pointer-events:none";
        document.body.appendChild(o.audio);
      }
      try {
        o.audio.srcObject = stream;
        var p = o.audio.play();
        if (p && p.catch) p.catch(function () {});
      } catch (err) {}
      rtcMeterRemote(peer);
      rtcConnectedNow();
    };
    pc.onconnectionstatechange = function () {
      if (pc.connectionState === "failed" || pc.connectionState === "closed") rtcDropPeer(peer);
      else rtcConnectedNow();
    };
    if (RTC.local) {
      try { RTC.local.getAudioTracks().forEach(function (t) { pc.addTrack(t, RTC.local); }); } catch (e) {}
    }
    return o;
  }

  function rtcConnectedNow() {
    var any = Object.keys(RTC.peers).some(function (p) {
      return RTC.peers[p].pc.connectionState === "connected";
    });
    RTC.connected = any;
    updateCallBtn();
  }

  function rtcDropPeer(peer) {
    var o = RTC.peers[peer];
    if (!o) return;
    delete RTC.peers[peer];
    delete RTC.iceQ[peer];
    delete RTC.meterRem[peer];
    try { o.pc.close(); } catch (e) {}
    if (o.audio) {
      try { o.audio.pause(); o.audio.srcObject = null; o.audio.remove(); } catch (e) {}
    }
    rtcConnectedNow();
  }

  function rtcOffer(peer) {
    if (!RTC.on || !RTC.local || RTC.peers[peer]) return;
    var o = rtcNewPeer(peer);
    if (!o) return;
    o.pc.createOffer().then(function (desc) {
      return o.pc.setLocalDescription(desc);
    }).then(function () {
      rtcPublish(peer, { t: "m-offer", sdp: o.pc.localDescription });
    }).catch(function () {
      rtcDropPeer(peer);
    });
  }

  function rtcReconcile() {
    if (!RTC.on) return;
    var ids = RTC.ids || [];
    Object.keys(RTC.peers).forEach(function (p) {
      if (ids.indexOf(p) < 0) rtcDropPeer(p);
    });
    ids.forEach(function (id) {
      if (!id || id === MQ.id) return;
      var o = RTC.peers[id];
      if (o) {
        if (MQ.id < id && o.pc.connectionState === "new" && Date.now() - o.at > 8000) {
          rtcDropPeer(id);
        } else {
          return;
        }
      }
      if (MQ.id < id) rtcOffer(id);
    });
    rtcConnectedNow();
  }

  function rtcHostRoster() {
    if (!ONLINE.host) return;
    if (!RTC.on && !Object.keys(RTC.onIds).length) return;
    var ids = [];
    if (RTC.on && RTC.local) ids.push(MQ.id);
    Object.keys(RTC.onIds).forEach(function (id) {
      if (!id || id === MQ.id) return;
      if (!ONLINE.peers[id]) { delete RTC.onIds[id]; return; }
      ids.push(id);
    });
    RTC.ids = ids;
    rtcCallPublish({ t: "roster", ids: ids, host: MQ.id });
    rtcReconcile();
  }

  function mqttOnCall(msg) {
    if (!msg || !msg.from) return;
    if (msg.t === "hello") {
      if (!ONLINE.host) return;
      if (!ONLINE.peers[msg.from]) return;
      RTC.onIds[msg.from] = true;
      rtcHostRoster();
      return;
    }
    if (msg.t === "bye") {
      if (ONLINE.host) {
        delete RTC.onIds[msg.from];
        rtcHostRoster();
      }
      rtcDropPeer(msg.from);
      return;
    }
    if (msg.t === "roster") {
      if (ONLINE.host) return;
      if (msg.host && MQ.hostId && msg.host !== MQ.hostId) return;
      RTC.ids = (msg.ids || []).filter(function (id) { return typeof id === "string" && id; });
      rtcReconcile();
    }
  }

  function rtcUnlockAudio() {
    try {
      if (!RTC.unlockEl) {
        RTC.unlockEl = document.createElement("audio");
        RTC.unlockEl.setAttribute("playsinline", "");
        RTC.unlockEl.src = ROOM.silent || (ROOM.silent = roomSilentUrl());
        document.body.appendChild(RTC.unlockEl);
      }
      var p = RTC.unlockEl.play();
      if (p && p.then) {
        p.then(function () {
          try { RTC.unlockEl.pause(); RTC.unlockEl.currentTime = 0; } catch (e) {}
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function callOnlineToggle() {
    if (RTC.on) { rtcStop(false); return; }
    if (!window.RTCPeerConnection) { toast("Máy không hỗ trợ nói chuyện"); return; }
    if (!window.__FAKE_MIC && (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)) {
      toast("Máy không hỗ trợ micro");
      return;
    }
    RTC.on = true;
    RTC.connected = false;
    RTC.peers = {};
    RTC.iceQ = {};
    RTC.ids = [];
    rtcUnlockAudio();
    vnStopAudio();
    updateCallBtn();
    callMic().then(function (stream) {
      if (!RTC.on) {
        stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
        return;
      }
      RTC.local = stream;
      rtcMeterStart();
      rtcCallPublish({ t: "hello" });
      if (ONLINE.host) {
        RTC.onIds[MQ.id] = true;
        rtcHostRoster();
      }
      clearInterval(RTC.helloTimer);
      RTC.helloTimer = setInterval(function () {
        if (RTC.on && MQ.connected) rtcCallPublish({ t: "hello" });
      }, 5000);
      updateCallBtn();
    }).catch(function () {
      rtcStop(true);
      toast("Cần quyền micro để nói chuyện");
    });
  }

  function rtcStop(silent) {
    var was = RTC.on;
    RTC.on = false;
    RTC.connected = false;
    rtcMeterStop();
    clearInterval(RTC.helloTimer);
    RTC.helloTimer = null;
    rtcCallPublish({ t: "bye" });
    Object.keys(RTC.peers).forEach(function (p) {
      rtcPublish(p, { t: "m-bye" });
      rtcDropPeer(p);
    });
    RTC.peers = {};
    RTC.iceQ = {};
    RTC.ids = [];
    if (ONLINE.host) {
      delete RTC.onIds[MQ.id];
      rtcHostRoster();
    }
    if (RTC.local) {
      RTC.local.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      RTC.local = null;
    }
    if (ROOM.call.fakeOsc) { try { ROOM.call.fakeOsc.stop(); } catch (e) {} ROOM.call.fakeOsc = null; }
    if (ROOM.call.fakeCtx) { try { ROOM.call.fakeCtx.close(); } catch (e) {} ROOM.call.fakeCtx = null; }
    updateCallBtn();
    if (was && !silent) toast("Đã tắt nói chuyện");
  }

  function rtcOnOffer(msg) {
    if (!RTC.on || !RTC.local || !msg.sdp) return;
    var known = msg.from === MQ.hostId || (RTC.ids || []).indexOf(msg.from) >= 0;
    if (!known) return;
    rtcDropPeer(msg.from);
    var o = rtcNewPeer(msg.from);
    if (!o) return;
    o.pc.setRemoteDescription(msg.sdp).then(function () {
      rtcFlushIce(msg.from);
      return o.pc.createAnswer();
    }).then(function (ans) {
      return o.pc.setLocalDescription(ans);
    }).then(function () {
      rtcPublish(msg.from, { t: "m-answer", sdp: o.pc.localDescription });
    }).catch(function () {
      rtcDropPeer(msg.from);
    });
  }

  function rtcOnAnswer(msg) {
    var o = RTC.peers[msg.from];
    if (!o || !msg.sdp) return;
    o.pc.setRemoteDescription(msg.sdp).then(function () {
      rtcFlushIce(msg.from);
    }).catch(function () {
      rtcDropPeer(msg.from);
    });
  }

  function rtcOnMessage(msg) {
    if (!msg || !msg.from) return;
    if (msg.t === "m-offer") rtcOnOffer(msg);
    else if (msg.t === "m-answer") rtcOnAnswer(msg);
    else if (msg.t === "m-ice") rtcApplyIce(msg.from, msg.cand);
    else if (msg.t === "m-bye") rtcDropPeer(msg.from);
  }

  function rtcMeterInit() {
    if (RTC.meterEl) return;
    var el = document.createElement("div");
    el.id = "callMeter";
    el.className = "call-meter";
    el.hidden = true;
    var bars = "";
    for (var i = 0; i < 11; i++) bars += "<i></i>";
    el.innerHTML =
      '<div class="cm-row"><b>Mic</b><span class="cm-bars" data-cm="mic">' + bars + "</span></div>" +
      '<div class="cm-row"><b>Bạn</b><span class="cm-bars" data-cm="rem">' + bars + "</span></div>" +
      '<div class="cm-acts"><button type="button" class="cm-play" id="cmBeep">Nghe thử</button>' +
      '<button type="button" class="cm-play" id="cmPlay" hidden>Bật tiếng</button></div>';
    document.body.appendChild(el);
    RTC.meterEl = el;
    $("cmBeep").onclick = function () {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        var ac = new AC();
        if (ac.state === "suspended") ac.resume();
        var o = ac.createOscillator();
        var g = ac.createGain();
        g.gain.value = 0.18;
        o.frequency.value = 660;
        o.connect(g);
        g.connect(ac.destination);
        o.start();
        o.stop(ac.currentTime + 0.3);
        setTimeout(function () { try { ac.close(); } catch (e) {} }, 600);
      } catch (e) {}
    };
    $("cmPlay").onclick = function () {
      rtcPlayAll();
      $("cmPlay").hidden = true;
    };
  }

  function rtcMeterRms(an) {
    if (!an) return 0;
    try {
      if (!an.__buf) an.__buf = new Float32Array(an.fftSize);
      an.getFloatTimeDomainData(an.__buf);
      var sum = 0;
      for (var i = 0; i < an.__buf.length; i++) sum += an.__buf[i] * an.__buf[i];
      return Math.sqrt(sum / an.__buf.length);
    } catch (e) { return 0; }
  }

  function rtcPlayAll() {
    Object.keys(RTC.peers).forEach(function (p) {
      var a = RTC.peers[p].audio;
      if (!a) return;
      try {
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () {});
      } catch (e) {}
    });
  }

  function rtcMeterRemote(peer) {
    var o = RTC.peers[peer];
    if (!o || !o.audio || !o.audio.srcObject || !RTC.meterCtx || RTC.meterRem[peer]) return;
    try {
      var an = RTC.meterCtx.createAnalyser();
      an.fftSize = 512;
      RTC.meterCtx.createMediaStreamSource(o.audio.srcObject).connect(an);
      RTC.meterRem[peer] = an;
    } catch (e) {}
  }

  function rtcMeterPush(kind, level) {
    if (!RTC.meterEl) return;
    var box = RTC.meterEl.querySelector('[data-cm="' + kind + '"]');
    if (!box) return;
    var bars = box.children;
    var seq = RTC.meterSeq[kind] || (RTC.meterSeq[kind] = []);
    seq.unshift(level);
    if (seq.length > bars.length) seq.length = bars.length;
    for (var i = 0; i < bars.length; i++) {
      var v = seq[i] || 0;
      bars[i].style.height = (3 + Math.min(1, v * 8) * 11).toFixed(1) + "px";
      bars[i].classList.toggle("hot", v > 0.01);
    }
  }

  function rtcMeterTick() {
    if (!RTC.on) return;
    var lv = rtcMeterRms(RTC.meterLocal);
    var rv = 0;
    Object.keys(RTC.meterRem).forEach(function (p) { rv = Math.max(rv, rtcMeterRms(RTC.meterRem[p])); });
    rtcMeterPush("mic", lv);
    rtcMeterPush("rem", rv);
    var now = Date.now();
    if (lv > 0.008) RTC.lastMicAt = now;
    if (rv > 0.008) RTC.lastRemAt = now;
    if (!RTC.micWarned && RTC.meterStartAt && now - RTC.meterStartAt > 4000 && now - (RTC.lastMicAt || 0) > 4000) {
      RTC.micWarned = true;
      toast("Micro chưa thu được tiếng — kiểm tra quyền micro");
    }
    var connected = Object.keys(RTC.peers).some(function (p) { return RTC.peers[p].pc.connectionState === "connected"; });
    if (!RTC.remWarned && connected && now - (RTC.lastRemAt || 0) > 7000) {
      RTC.remWarned = true;
      toast("Đã kết nối nhưng chưa nhận tiếng — kiểm tra âm lượng máy kia");
    }
    var paused = Object.keys(RTC.peers).some(function (p) {
      var a = RTC.peers[p].audio;
      return a && a.paused;
    });
    var play = $("cmPlay");
    if (play) play.hidden = !paused;
  }

  function rtcMeterStart() {
    rtcMeterInit();
    if (!RTC.meterCtx) {
      try { RTC.meterCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    }
    if (RTC.meterCtx.state === "suspended") RTC.meterCtx.resume();
    RTC.meterEl.hidden = false;
    if (RTC.local && !RTC.meterLocal) {
      try {
        var an = RTC.meterCtx.createAnalyser();
        an.fftSize = 512;
        RTC.meterCtx.createMediaStreamSource(RTC.local).connect(an);
        RTC.meterLocal = an;
      } catch (e) {}
    }
    Object.keys(RTC.peers).forEach(function (p) { rtcMeterRemote(p); });
    RTC.meterStartAt = Date.now();
    RTC.micWarned = false;
    RTC.remWarned = false;
    RTC.lastMicAt = 0;
    RTC.lastRemAt = 0;
    clearInterval(RTC.meterTimer);
    RTC.meterTimer = setInterval(rtcMeterTick, 120);
  }

  function rtcMeterStop() {
    clearInterval(RTC.meterTimer);
    RTC.meterTimer = null;
    if (RTC.meterEl) RTC.meterEl.hidden = true;
    if (RTC.meterCtx) { try { RTC.meterCtx.close(); } catch (e) {} RTC.meterCtx = null; }
    RTC.meterLocal = null;
    RTC.meterRem = {};
    RTC.meterSeq = {};
    RTC.meterStartAt = 0;
    RTC.micWarned = false;
    RTC.remWarned = false;
    RTC.lastMicAt = 0;
    RTC.lastRemAt = 0;
  }

  var CLIP = {
    want: false, starting: false, rec: false, cancel: false, mr: null, stream: null, chunks: [],
    mime: "", t0: 0, timer: null, ac: null, an: null, buf: null, wave: [], barSeq: [],
    sending: false, queue: [], cur: null, maxMs: 15000
  };

  function clipClock(sec) {
    var s = Math.max(0, Math.round(sec));
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }

  function clipCanSend() {
    return ONLINE.game && (ONLINE.host ? Object.keys(ONLINE.peers).length > 0 : !!ONLINE.active);
  }

  function clipPickMime() {
    var types = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/ogg"];
    for (var i = 0; i < types.length; i++) {
      try {
        if (!window.MediaRecorder || !MediaRecorder.isTypeSupported || MediaRecorder.isTypeSupported(types[i])) return types[i];
      } catch (e) {}
    }
    return "";
  }

  function clipStart() {
    if (CLIP.want || CLIP.rec || CLIP.sending) return;
    if (!clipCanSend()) { toast("Chơi online để gửi tin nhắn thoại"); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      toast("Máy không hỗ trợ ghi âm");
      return;
    }
    CLIP.want = true;
    CLIP.starting = true;
    try { CLIP.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { CLIP.ac = null; }
    if (CLIP.ac && CLIP.ac.state === "suspended") CLIP.ac.resume();
    updateCallBtn();
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
      .then(function (stream) {
        if (!CLIP.want) {
          stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
          clipCleanup();
          return;
        }
        CLIP.stream = stream;
        CLIP.chunks = [];
        CLIP.mime = clipPickMime();
        try {
          CLIP.mr = CLIP.mime ? new MediaRecorder(stream, { mimeType: CLIP.mime }) : new MediaRecorder(stream);
        } catch (e) {
          CLIP.mr = null;
        }
        if (!CLIP.mr) {
          toast("Máy không ghi âm được");
          clipCleanup();
          return;
        }
        CLIP.mime = CLIP.mr.mimeType || CLIP.mime || "audio/webm";
        CLIP.mr.ondataavailable = function (e) { if (e.data && e.data.size) CLIP.chunks.push(e.data); };
        CLIP.mr.onstop = function () { clipFinish(); };
        CLIP.mr.onerror = function () { clipCleanup(); toast("Ghi âm bị lỗi"); };
        try { CLIP.mr.start(120); } catch (e) { clipCleanup(); return; }
        CLIP.rec = true;
        CLIP.starting = false;
        CLIP.t0 = Date.now();
        CLIP.wave = [];
        CLIP.barSeq = [];
        if (CLIP.ac) {
          try {
            CLIP.an = CLIP.ac.createAnalyser();
            CLIP.an.fftSize = 512;
            CLIP.buf = new Float32Array(CLIP.an.fftSize);
            CLIP.ac.createMediaStreamSource(stream).connect(CLIP.an);
          } catch (e) { CLIP.an = null; }
        }
        clearInterval(CLIP.timer);
        CLIP.timer = setInterval(clipTick, 140);
        updateCallBtn();
      })
      .catch(function () {
        CLIP.want = false;
        clipCleanup();
        toast("Cần quyền micro để gửi tin nhắn thoại");
      });
  }

  function clipTick() {
    if (!CLIP.rec) return;
    var sec = (Date.now() - CLIP.t0) / 1000;
    var lv = 0;
    if (CLIP.an && CLIP.buf) {
      try {
        CLIP.an.getFloatTimeDomainData(CLIP.buf);
        var sum = 0;
        for (var i = 0; i < CLIP.buf.length; i++) sum += CLIP.buf[i] * CLIP.buf[i];
        lv = Math.sqrt(sum / CLIP.buf.length);
      } catch (e) {}
    }
    CLIP.wave.push(Math.round(Math.min(1, lv * 6) * 100) / 100);
    if (CLIP.wave.length > 60) CLIP.wave.shift();
    var bars = $("callBars");
    if (bars) {
      CLIP.barSeq.unshift(lv);
      if (CLIP.barSeq.length > bars.children.length) CLIP.barSeq.length = bars.children.length;
      for (var k = 0; k < bars.children.length; k++) {
        bars.children[k].style.height = (3 + Math.min(1, (CLIP.barSeq[k] || 0) * 8) * 11).toFixed(1) + "px";
      }
    }
    var txt = $("callTxt");
    if (txt) txt.textContent = (LANG === "en" ? "Recording… " : "Đang ghi… ") + clipClock(sec);
    if (sec * 1000 >= CLIP.maxMs) clipStop(false);
  }

  function clipStop(cancel) {
    CLIP.want = false;
    if (CLIP.starting && !CLIP.rec) return;
    if (!CLIP.rec) return;
    CLIP.cancel = !!cancel;
    CLIP.rec = false;
    clearInterval(CLIP.timer);
    CLIP.timer = null;
    try { CLIP.mr.stop(); } catch (e) { clipCleanup(); }
  }

  function clipCleanup() {
    clearInterval(CLIP.timer);
    CLIP.timer = null;
    CLIP.rec = false;
    CLIP.starting = false;
    if (CLIP.stream) {
      CLIP.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      CLIP.stream = null;
    }
    if (CLIP.ac) { try { CLIP.ac.close(); } catch (e) {} CLIP.ac = null; }
    CLIP.an = null;
    CLIP.buf = null;
    CLIP.mr = null;
    CLIP.barSeq = [];
    var bars = $("callBars");
    if (bars) Array.prototype.forEach.call(bars.children, function (b) { b.style.height = "3px"; });
    updateCallBtn();
  }

  function clipFinish() {
    var dur = (Date.now() - CLIP.t0) / 1000;
    var blob = null;
    try { blob = new Blob(CLIP.chunks, { type: CLIP.mime || "audio/webm" }); } catch (e) {}
    var wave = CLIP.wave.slice(-24);
    var cancel = CLIP.cancel;
    CLIP.chunks = [];
    CLIP.cancel = false;
    clipCleanup();
    if (cancel || !blob) return;
    if (dur < 0.6 || blob.size < 300) { toast("Giữ lâu hơn để nói"); return; }
    clipSend(blob, dur, wave);
  }

  function clipSend(blob, dur, wave) {
    if (!MQ.connected) { toast("Chưa kết nối máy chủ game"); return; }
    if (blob.size > 480 * 1024) { toast("Đoạn ghi quá dài — nói ngắn hơn"); return; }
    var p = playerById(ONLINE.me) || activePlayer() || state.players[0];
    if (!p) return;
    var si = state.players.indexOf(p);
    var meta = {
      t: "clip",
      id: uid(),
      senderId: MQ.id,
      from: p.name,
      dur: Math.round(dur * 10) / 10,
      seat: seatOf(p, si),
      color: p.color || 0,
      wave: wave || [],
      mime: blob.type || "audio/webm"
    };
    CLIP.sending = true;
    updateCallBtn();
    var fr = new FileReader();
    fr.onload = function () {
      CLIP.sending = false;
      var b64 = String(fr.result || "").split(",")[1] || "";
      if (!b64 || b64.length > 700000) { updateCallBtn(); toast("Đoạn ghi quá dài"); return; }
      meta.b64 = b64;
      mqttPublish(MQ_VOICE, meta);
      updateCallBtn();
      toast("Đã gửi tin nhắn thoại");
    };
    fr.onerror = function () { CLIP.sending = false; updateCallBtn(); toast("Không gửi được tin nhắn thoại"); };
    fr.readAsDataURL(blob);
  }

  function clipIncoming(msg) {
    if (!msg || !msg.b64 || !msg.id) return;
    if (msg.senderId && msg.senderId === MQ.id) return;
    if (!ONLINE.game) return;
    CLIP.rx = (CLIP.rx || 0) + 1;
    var bin;
    try { bin = atob(msg.b64); } catch (e) { return; }
    if (!bin.length || bin.length > 700 * 1024) return;
    var u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    var blob;
    try { blob = new Blob([u8.buffer], { type: String(msg.mime || "audio/webm") }); } catch (e) { return; }
    CLIP.lastSize = blob.size;
    CLIP.lastMime = blob.type;
    CLIP.queue.push({
      id: msg.id,
      from: String(msg.from || "Khách"),
      seat: msg.seat,
      color: msg.color,
      dur: Math.max(0.5, Number(msg.dur) || 1),
      url: URL.createObjectURL(blob)
    });
    clipNext();
  }

  function clipNext() {
    if (CLIP.cur || !CLIP.queue.length) return;
    CLIP.cur = CLIP.queue.shift();
    clipShow(CLIP.cur);
  }

  function clipShow(item) {
    CLIP.shown = (CLIP.shown || 0) + 1;
    var el = document.createElement("div");
    el.className = "clip-toast";
    el.innerHTML =
      '<img class="ct-av" alt="">' +
      '<div class="ct-body"><div class="ct-name"></div><div class="ct-sub">Tin nhắn thoại · ' + clipClock(item.dur) + "</div></div>" +
      '<span class="ct-bars"><i></i><i></i><i></i><i></i><i></i></span>' +
      '<button class="ct-close" type="button" aria-label="Đóng">×</button>' +
      '<span class="ct-progress"><i></i></span>';
    el.querySelector(".ct-av").src = seatSrc({ seat: item.seat, color: item.color }, 0);
    el.querySelector(".ct-name").textContent = item.from;
    document.body.appendChild(el);
    var audio = new Audio(item.url);
    audio.preload = "auto";
    audio.setAttribute("playsinline", "");
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      CLIP.done = (CLIP.done || 0) + 1;
      try { audio.pause(); } catch (e) {}
      try { audio.src = ""; } catch (e) {}
      try { URL.revokeObjectURL(item.url); } catch (e) {}
      try { el.remove(); } catch (e) {}
      CLIP.cur = null;
      setTimeout(clipNext, 350);
    }
    function tryPlay() {
      var pr = null;
      try { pr = audio.play(); } catch (e) {}
      if (pr && pr.then) {
        pr.then(function () {
          el.classList.add("playing");
          var sub = el.querySelector(".ct-sub");
          if (sub) sub.textContent = "Tin nhắn thoại · " + clipClock(item.dur);
        }).catch(function () {
          var sub = el.querySelector(".ct-sub");
          if (sub) sub.textContent = "Bấm để nghe";
        });
      } else {
        el.classList.add("playing");
      }
    }
    audio.addEventListener("ended", finish);
    audio.addEventListener("error", finish);
    audio.addEventListener("timeupdate", function () {
      if (!audio.duration || !isFinite(audio.duration)) return;
      var bar = el.querySelector(".ct-progress i");
      if (bar) bar.style.width = Math.min(100, audio.currentTime / audio.duration * 100).toFixed(1) + "%";
    });
    el.addEventListener("click", function (e) {
      if (e.target.closest(".ct-close")) { finish(); return; }
      tryPlay();
    });
    setTimeout(function () {
      if (done) return;
      var sub = el.querySelector(".ct-sub");
      if (sub && !el.classList.contains("playing")) sub.textContent = "Bấm để nghe";
    }, 1200);
    setTimeout(finish, Math.max(6000, (item.dur + 6) * 1000));
    tryPlay();
  }

  function onlineStateCopy() {
    var copy;
    try { copy = JSON.parse(JSON.stringify(state)); } catch (e) { return null; }
    delete copy._pop;
    delete copy._payout;
    delete copy._showOld;
    delete copy._usedForce;
    if (ONLINE.host) copy._hostId = MQ.id;
    return copy;
  }

  function mqttPublish(topic, obj, opts) {
    if (!MQ.client || !MQ.connected) return false;
    try {
      MQ.client.publish(topic, JSON.stringify(obj), opts || { qos: 0 });
      return true;
    } catch (e) { return false; }
  }

  function mqttPublishHost() {
    mqttPublish(MQ_TOPICS.host, { t: "host", id: MQ.id, live: true, at: Date.now() }, { qos: 0, retain: true });
  }

  function mqttPublishHostGone() {
    mqttPublish(MQ_TOPICS.host, { t: "host", id: MQ.id, live: false, at: Date.now() }, { qos: 0, retain: true });
  }

  function mqttHostLive() {
    return !!(MQ.hostId && MQ.hostLive && Date.now() - MQ.hostAt < 15000);
  }

  function mqttStartHeartbeat() {
    clearInterval(MQ.hostTimer);
    MQ.hostTimer = setInterval(function () {
      if (ONLINE.host && MQ.connected) mqttPublishHost();
    }, 4000);
  }

  function mqttHostCheck() {
    if (!MQ.connected) return;
    if (ONLINE.host) return;
    if (MQ.hostLive && Date.now() - MQ.hostAt > 15000) {
      MQ.hostLive = false;
      ONLINE.available = false;
      if (ONLINE.active) onlineGuestQuit("Chủ game đã rời");
      else if (ONLINE.pending) {
        ONLINE.pending = false;
        clearTimeout(ONLINE.pendingTimer);
        ONLINE.pendingToken = null;
        toast("Chủ game không phản hồi");
      }
      paintHome();
    }
  }

  function mqttErrorToast(text) {
    if (!MQ.netToastAt || Date.now() - MQ.netToastAt > 15000) {
      MQ.netToastAt = Date.now();
      toast(text);
    }
  }

  function mqttStart() {
    if (MQ.client || !window.mqtt) return;
    MQ.id = "bc" + Math.random().toString(16).slice(2, 10);
    MQ.connecting = true;
    MQ.client = window.mqtt.connect(MQ_BROKER, {
      clientId: MQ.id,
      clean: true,
      keepalive: 30,
      connectTimeout: 9000,
      reconnectPeriod: 4000,
      will: {
        topic: MQ_TOPICS.host,
        payload: JSON.stringify({ t: "host", id: MQ.id, live: false, at: 0, role: "guest" }),
        qos: 0,
        retain: true
      }
    });
    MQ.client.on("connect", mqttOnConnect);
    MQ.client.on("message", mqttOnMessage);
    MQ.client.on("error", function () {
      MQ.connected = false;
      mqttErrorToast("Không kết nối được máy chủ game — kiểm tra mạng");
    });
    MQ.client.on("close", function () {
      MQ.connected = false;
      paintHome();
    });
    MQ.client.on("offline", function () {
      MQ.connected = false;
      paintHome();
    });
    MQ.client.on("reconnect", function () { MQ.connecting = true; });
    if (!MQ.checkTimer) MQ.checkTimer = setInterval(mqttHostCheck, 4000);
  }

  function mqttOnConnect() {
    MQ.connected = true;
    MQ.connecting = false;
    try {
      MQ.client.subscribe([MQ_TOPICS.host, MQ_TOPICS.state, MQ_TOPICS.join, MQ_TOPICS.act, MQ_TOPICS.will, MQ_VOICE, MQ_CALL, rtcTopic(MQ.id), mqttTopicTo(MQ.id)]);
    } catch (e) {}
    if (ONLINE.host) {
      MQ.role = "host";
      MQ.hostId = MQ.id;
      MQ.hostLive = true;
      MQ.hostAt = Date.now();
      mqttPublishHost();
      mqttStartHeartbeat();
      clearInterval(RTC.rosterTimer);
      RTC.rosterTimer = setInterval(function () { if (ONLINE.host) rtcHostRoster(); }, 5000);
      if (RTC.on) { RTC.onIds[MQ.id] = true; rtcHostRoster(); }
      if (ONLINE.peers && Object.keys(ONLINE.peers).length) save();
    } else if (ONLINE.claiming || MQ.pendingHost) {
      MQ.pendingHost = false;
      setTimeout(mqttHostClaim, 260);
    } else if (ONLINE.active) {
      MQ.role = "guest";
      mqttGuestRejoin();
      if (RTC.on) rtcCallPublish({ t: "hello" });
    }
    paintHome();
  }

  function mqttOnMessage(topic, payload) {
    var msg;
    try { msg = JSON.parse(payload.toString()); } catch (e) { return; }
    if (!msg) return;
    if (topic === MQ_VOICE) { MQ.voiceRx = (MQ.voiceRx || 0) + 1; MQ.lastVoice = msg.t; }
    else if (topic === MQ_TOPICS.act) { MQ.actRx = (MQ.actRx || 0) + 1; }
    else if (topic === MQ_TOPICS.state) { MQ.stateRx = (MQ.stateRx || 0) + 1; }
    if (topic === MQ_TOPICS.host) mqttOnHost(msg);
    else if (topic === MQ_TOPICS.join) mqttOnJoin(msg);
    else if (topic === MQ_TOPICS.act) mqttOnAct(msg);
    else if (topic === MQ_TOPICS.state) mqttOnState(msg);
    else if (topic === MQ_TOPICS.will) mqttOnWill(msg);
    else if (topic === rtcTopic(MQ.id)) rtcOnMessage(msg);
    else if (topic === MQ_CALL) mqttOnCall(msg);
    else if (topic === MQ_VOICE) mqttOnVoice(msg);
    else if (topic === mqttTopicTo(MQ.id)) mqttOnTo(msg);
  }

  function mqttOnHost(msg) {
    if (!msg || msg.t !== "host" || !msg.id) return;
    if (msg.id === MQ.id) {
      MQ.hostId = MQ.id;
      MQ.hostAt = Date.now();
      MQ.hostLive = !!msg.live;
      return;
    }
    if (msg.live) {
      if (ONLINE.host && msg.id < MQ.id) {
        toast("Đã có chủ game khác");
        onlineHostStop();
        return;
      }
      if (ONLINE.claiming && msg.id < MQ.id) {
        ONLINE.claiming = false;
        ONLINE.game = false;
        onlineHostBusy();
        return;
      }
      if (ONLINE.host) return;
      var changed = MQ.hostId !== msg.id;
      MQ.hostId = msg.id;
      MQ.hostAt = Date.now();
      MQ.hostLive = true;
      if (ONLINE.active && changed) {
        onlineGuestQuit("Chủ game đã thay đổi");
        return;
      }
      if (!ONLINE.active && !ONLINE.pending) {
        ONLINE.available = true;
        paintHome();
        if (!ONLINE.autoPrompted && screenOn("home") && !modalVisible()) {
          ONLINE.autoPrompted = true;
          setTimeout(function () {
            if (ONLINE.available && !ONLINE.active && !ONLINE.pending && screenOn("home") && !modalVisible()) openOnlineJoin();
          }, 450);
        }
      }
    } else {
      if (ONLINE.host && msg.role === "guest" && ONLINE.peers[msg.id]) {
        onlineDropPeer(msg.id);
        return;
      }
      if (msg.id === MQ.hostId) {
        MQ.hostLive = false;
        MQ.hostAt = 0;
        ONLINE.available = false;
        if (ONLINE.active) onlineGuestQuit("Chủ game đã rời");
        else if (ONLINE.pending) {
          ONLINE.pending = false;
          clearTimeout(ONLINE.pendingTimer);
          ONLINE.pendingToken = null;
          toast("Chủ game đã rời");
        }
        paintHome();
      }
    }
  }

  function mqttOnJoin(msg) {
    if (!ONLINE.host || !msg || !msg.guestId) return;
    onlineJoinRequest(msg.guestId, msg.name);
  }

  function mqttOnAct(msg) {
    if (!ONLINE.host || !msg) return;
    if (msg.t === "gbet") onlineApplyBet(msg.guestId, msg.face);
    else if (msg.t === "gtake") onlineApplyTake(msg.guestId, msg.face);
    else if (msg.t === "leave") onlineDropPeer(msg.guestId);
  }

  function mqttOnState(msg) {
    if (ONLINE.host || !ONLINE.active) return;
    if (!msg || msg.t !== "gstate" || !msg.state) return;
    if (ONLINE.hostId && msg.state._hostId && msg.state._hostId !== ONLINE.hostId) return;
    onlineApplyHostState(msg.state);
  }

  function mqttOnTo(msg) {
    if (ONLINE.host || !msg) return;
    if (msg.t === "welcome" || msg.t === "deny") onlineGuestMessage(msg);
  }

  function mqttOnWill(msg) {
    if (!ONLINE.host || !msg || !msg.id) return;
    if (ONLINE.peers[msg.id]) onlineDropPeer(msg.id);
  }

  function mqttGuestRejoin() {
    if (!MQ.connected || !ONLINE.active || ONLINE.host) return;
    var me = playerById(ONLINE.me);
    mqttPublish(MQ_TOPICS.join, { t: "join", name: me ? me.name : "", guestId: MQ.id });
  }

  function mqttHostClaim() {
    if (!ONLINE.claiming || ONLINE.host) return;
    if (mqttHostLive() && MQ.hostId !== MQ.id) {
      ONLINE.claiming = false;
      ONLINE.game = false;
      MQ.role = "none";
      onlineHostBusy();
      return;
    }
    mqttPublishHost();
    ONLINE.host = true;
    ONLINE.game = true;
    ONLINE.claiming = false;
    ONLINE.hostId = MQ.id;
    MQ.role = "host";
    MQ.hostId = MQ.id;
    MQ.hostLive = true;
    MQ.hostAt = Date.now();
    mqttStartHeartbeat();
    clearInterval(RTC.rosterTimer);
    RTC.rosterTimer = setInterval(function () { if (ONLINE.host) rtcHostRoster(); }, 5000);
    if (RTC.on) { RTC.onIds[MQ.id] = true; rtcHostRoster(); }
    toast("Đã bật online · máy khác mở game để tham gia");
    updateCallBtn();
    vnRenderRoom();
    save();
  }

  function onlineScheduleState() {
    clearTimeout(ONLINE.stateTimer);
    ONLINE.stateTimer = setTimeout(onlineBroadcast, 70);
  }

  function onlineBroadcast() {
    if (!ONLINE.host || !MQ.connected) return;
    var copy = onlineStateCopy();
    if (!copy) return;
    mqttPublish(MQ_TOPICS.state, { t: "gstate", state: copy });
  }

  function onlineHostStart() {
    if (ONLINE.active || ONLINE.host || ONLINE.claiming) return;
    ONLINE.game = true;
    ONLINE.claiming = true;
    MQ.pendingHost = true;
    toast("Đang bật online…");
    mqttStart();
    if (MQ.connected) {
      MQ.pendingHost = false;
      setTimeout(mqttHostClaim, 260);
    }
    updateCallBtn();
  }

  function onlineHostBusy() {
    ONLINE.claiming = false;
    ONLINE.host = false;
    ONLINE.game = false;
    MQ.role = "none";
    MQ.pendingHost = false;
    updateCallBtn();
    vnRenderRoom();
    openModal(
      '<button class="close" type="button" data-close aria-label="Đóng">×</button>' +
      "<h3>Đang có game khác mở</h3>" +
      "<p>Một thiết bị khác đang giữ game trực tuyến. Bạn có thể vào game đó, hoặc chơi ngoại tuyến trên máy này.</p>" +
      '<div class="setup-actions"><button type="button" class="btn-cream" data-close id="offlineGo">Chơi ngoại tuyến</button>' +
      '<button type="button" class="btn-gold" id="joinOther">Vào game đó</button></div>'
    );
    $("offlineGo").onclick = function () { closeModal(); toast("Đang chơi ngoại tuyến"); };
    $("joinOther").onclick = function () {
      closeModal();
      onlineProbe();
      setTimeout(function () {
        if (MQ.hostLive) openOnlineJoin();
        else toast("Chưa thấy game — thử lại sau");
      }, 700);
    };
  }

  function onlineHostStop(reason) {
    if (!ONLINE.host && !ONLINE.game && !ONLINE.claiming) return;
    rtcStop(true);
    clearInterval(RTC.rosterTimer);
    RTC.rosterTimer = null;
    rtcCallPublish({ t: "bye" });
    mqttPublishHostGone();
    clearInterval(MQ.hostTimer);
    MQ.hostTimer = null;
    ONLINE.stopping = true;
    ONLINE.host = false;
    ONLINE.game = false;
    ONLINE.claiming = false;
    ONLINE.hostId = null;
    ONLINE.peers = {};
    ONLINE.requests = [];
    MQ.role = "none";
    MQ.pendingHost = false;
    MQ.hostLive = false;
    MQ.hostId = "";
    MQ.hostAt = 0;
    hideJoinBar();
    if (state && state.players) {
      state.players.forEach(function (p) { if (p.guest) p.online = false; });
    }
    if (state && state.voiceRoom) state.voiceRoom.code = "";
    save();
    updateCallBtn();
    vnRenderRoom();
    ONLINE.stopping = false;
    if (reason) toast(reason);
    onlineProbe();
  }

  function onlineProbeClose() {
    ONLINE.available = false;
    paintHome();
  }

  function onlineProbeRetry() {
    if (!MQ.client) mqttStart();
  }

  function onlineProbe() {
    if (ONLINE.active || ONLINE.host || ONLINE.claiming) return;
    mqttStart();
    if (!MQ.connected) return;
    ONLINE.available = mqttHostLive() && MQ.hostId !== MQ.id;
    paintHome();
  }

  function saveGuestName(name) {
    try { localStorage.setItem(GUEST_KEY, name); } catch (e) {}
  }

  function openOnlineJoin() {
    if (ONLINE.active) return;
    if (!MQ.connected) {
      toast("Đang kết nối máy chủ game…");
      mqttStart();
      return;
    }
    if (!MQ.hostLive) {
      toast("Chưa thấy game đang mở · nhờ máy chủ mở game trước");
      onlineProbe();
      return;
    }
    var last = "";
    try { last = localStorage.getItem(GUEST_KEY) || ""; } catch (e) {}
    openModal(
      '<button class="close" type="button" data-close aria-label="Đóng">×</button>' +
      "<h3>Tham gia game đang mở</h3>" +
      "<p>Nhập tên của bạn để vào bàn. Không cần mã phòng.</p>" +
      '<input class="rename" id="guestName" maxlength="14" value="' + esc(last) + '" placeholder="Tên của bạn" autocomplete="off">' +
      '<div class="setup-actions"><button type="button" class="btn-cream" data-close>Hủy</button>' +
      '<button type="button" class="btn-gold" id="guestGo">Tham gia</button></div>'
    );
    var input = $("guestName");
    if (!input) return;
    input.focus();
    input.select();
    function go() {
      var name = input.value.trim().slice(0, 14);
      if (!name) { toast("Nhập tên để tham gia"); input.focus(); return; }
      closeModal();
      onlineGuestJoin(name);
    }
    $("guestGo").onclick = go;
    input.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } };
  }

  function onlineGuestJoin(name) {
    if (!MQ.connected) { toast("Đang kết nối máy chủ game…"); mqttStart(); return; }
    if (!MQ.hostLive) { toast("Chưa thấy game đang mở"); onlineProbe(); return; }
    ONLINE.pending = true;
    saveGuestName(name);
    var token = MQ.id + ":" + Date.now();
    ONLINE.pendingToken = token;
    clearTimeout(ONLINE.pendingTimer);
    ONLINE.pendingTimer = setTimeout(function () {
      if (!ONLINE.pending || ONLINE.pendingToken !== token) return;
      ONLINE.pending = false;
      ONLINE.pendingToken = null;
      ONLINE.available = mqttHostLive();
      toast("Chủ game không phản hồi · thử lại");
      paintHome();
    }, 8000);
    mqttPublish(MQ_TOPICS.join, { t: "join", name: name, guestId: MQ.id });
    paintHome();
    toast("Đang vào game…");
  }

  function onlineApplyHostState(s) {
    if (!s || !s.players) return;
    var keep = {
      fit: state.fit, voiceStyle: state.voiceStyle, voiceName: state.voiceName,
      sound: state.sound, speak: state.speak
    };
    state = s;
    if (keep.fit != null) state.fit = keep.fit;
    if (keep.voiceStyle != null) state.voiceStyle = keep.voiceStyle;
    if (keep.voiceName != null) state.voiceName = keep.voiceName;
    if (keep.sound != null) state.sound = keep.sound;
    if (keep.speak != null) state.speak = keep.speak;
    state.voiceRoom = { code: LIVE_CODE };
    paintTable();
  }

  function onlineGuestMessage(data) {
    if (!data || !data.t) return;
    if (data.t === "welcome") {
      ONLINE.pending = false;
      clearTimeout(ONLINE.pendingTimer);
      ONLINE.pendingToken = null;
      ONLINE.active = true;
      ONLINE.host = false;
      ONLINE.game = true;
      ONLINE.autoPrompted = true;
      ONLINE.me = data.playerId;
      ONLINE.hostId = (data.state && data.state._hostId) || MQ.hostId;
      ONLINE.available = false;
      MQ.role = "guest";
      document.body.classList.add("guest-mode");
      onlineApplyHostState(data.state);
      show("table");
      fitBoard();
      paintTable();
      saveGuestName(data.name || "");
      updateCallBtn();
      vnRenderRoom();
      var me = playerById(ONLINE.me);
      toast("Đã vào game" + (me ? " · " + me.name : ""));
      return;
    }
    if (data.t === "deny") {
      ONLINE.pending = false;
      clearTimeout(ONLINE.pendingTimer);
      ONLINE.pendingToken = null;
      ONLINE.active = false;
      ONLINE.game = false;
      MQ.role = "none";
      toast(data.reason || "Chủ game từ chối");
      state = load() || fresh();
      show("home");
      paintHome();
      onlineProbe();
      return;
    }
    if (data.t === "gstate") {
      if (!ONLINE.active || ONLINE.host) return;
      if (ONLINE.hostId && data.state && data.state._hostId && data.state._hostId !== ONLINE.hostId) return;
      onlineApplyHostState(data.state);
      return;
    }
  }

  function onlineGuestQuit(reason) {
    if (!ONLINE.active && !ONLINE.pending && !ONLINE.game) return;
    rtcStop(true);
    var was = ONLINE.active || ONLINE.pending;
    ONLINE.stopping = true;
    if (ONLINE.active) mqttPublish(MQ_TOPICS.act, { t: "leave", guestId: MQ.id });
    ONLINE.active = false;
    ONLINE.pending = false;
    clearTimeout(ONLINE.pendingTimer);
    ONLINE.pendingToken = null;
    ONLINE.game = false;
    ONLINE.host = false;
    ONLINE.hostId = null;
    ONLINE.me = null;
    ONLINE.available = false;
    ONLINE.autoPrompted = true;
    ONLINE.requests = [];
    MQ.role = "none";
    document.body.classList.remove("guest-mode");
    state = load() || fresh();
    show("home");
    paintHome();
    updateCallBtn();
    vnRenderRoom();
    ONLINE.stopping = false;
    if (was && reason) toast(reason);
    onlineProbe();
  }

  function onlineJoinRequest(guestId, name) {
    if (!ONLINE.host || !guestId) return;
    if (ONLINE.peers[guestId]) { sendWelcome(guestId); return; }
    var p = addGuestPlayer(name, guestId);
    if (!p) {
      mqttPublish(mqttTopicTo(guestId), { t: "deny", reason: "Bàn đã đủ 6 người" });
      return;
    }
    ONLINE.peers[guestId] = p.id;
    sendWelcome(guestId);
    paintTable();
    updateCallBtn();
    vnRenderRoom();
    save();
    toast(p.name + " đã vào game");
  }

  function showJoinBar() { hideJoinBar(); }

  function hideJoinBar() {
    var bar = $("joinBar");
    if (!bar) return;
    bar.hidden = true;
    bar.classList.remove("on");
  }

  function joinRespond() { hideJoinBar(); }

  function addGuestPlayer(name, peer) {
    if (state.players.length >= 6) return null;
    var clean = String(name || "").trim().slice(0, 14) || "Khách";
    var lower = clean.toLowerCase();
    for (var i = 0; i < state.players.length; i++) {
      var q = state.players[i];
      if (q.guest && q.name.toLowerCase() === lower && !q.online) {
        q.online = true;
        return q;
      }
    }
    if (state.players.some(function (x) { return x.name.toLowerCase() === lower; })) {
      var base = clean.slice(0, 11);
      var n = 2;
      while (n < 30 && state.players.some(function (x) { return x.name.toLowerCase() === (base + " " + n).toLowerCase(); })) n++;
      clean = base + " " + n;
    }
    var p = blankPlayer(state.players.length);
    p.name = clean;
    p.coins = state.startCoins;
    p.guest = true;
    p.online = true;
    state.players.push(p);
    return p;
  }

  function sendWelcome(guestId) {
    var pid = ONLINE.peers[guestId];
    if (!pid) return;
    var copy = onlineStateCopy();
    var p = playerById(pid);
    mqttPublish(mqttTopicTo(guestId), { t: "welcome", playerId: pid, state: copy, name: p ? p.name : "" });
  }

  function onlineDropPeer(guestId) {
    if (!guestId) return;
    if (ONLINE.host) {
      delete RTC.onIds[guestId];
      rtcDropPeer(guestId);
      rtcHostRoster();
    }
    var pid = ONLINE.peers[guestId];
    if (!pid) return;
    var p = playerById(pid);
    if (p) p.online = false;
    delete ONLINE.peers[guestId];
    updateCallBtn();
    save();
  }

  function onlineGuestBet(face) {
    if (!ONLINE.active || ONLINE.host) return;
    if (state.phase !== "bet" || animating) { toast("Chưa tới lúc đặt"); return; }
    var me = playerById(ONLINE.me);
    if (!me) return;
    var idx = state.players.indexOf(me);
    if (state.mode === "rotate" && idx === state.banker) { toast("Bạn đang làm cái"); return; }
    if (me.coins < 1) { toast("Không đủ xu"); return; }
    mqttPublish(MQ_TOPICS.act, { t: "gbet", guestId: MQ.id, face: face });
  }

  function onlineGuestTake(face) {
    if (!ONLINE.active || ONLINE.host) return;
    if (state.phase !== "bet" || animating) return;
    var me = playerById(ONLINE.me);
    if (!me) return;
    if (!((state.bets[me.id] || {})[face])) { toast("Không có đồng nào ở ô này"); return; }
    mqttPublish(MQ_TOPICS.act, { t: "gtake", guestId: MQ.id, face: face });
  }

  function onlineApplyBet(guestId, face) {
    if (!ONLINE.host || !guestId) return;
    var pid = ONLINE.peers[guestId];
    if (!pid) return;
    placeFor(pid, face);
  }

  function onlineApplyTake(guestId, face) {
    if (!ONLINE.host || !guestId) return;
    var pid = ONLINE.peers[guestId];
    if (!pid) return;
    takeBack(pid, face, true);
  }

  function onlineMessage() {}

  function modalVisible() {
    var m = $("modal");
    return !!m && getComputedStyle(m).display !== "none";
  }

  function roomAutoPlay(note) {
    showVoiceToast(note);
    if (!callIsOn()) vnPlayNote(note, true);
  }

  function showVoiceToast(note) {
    var el = $("vnToast");
    if (!el) return;
    el.innerHTML = "🔊 <b>" + esc(note.fromName || "Khách") + "</b> vừa gửi tin nhắn thoại · chạm để nghe lại";
    el.hidden = false;
    el.classList.add("on");
    el.onclick = function () {
      var n = null;
      VN.notes.forEach(function (x) { if (x.id === note.id) n = x; });
      if (!n) return;
      openVoice();
      vnPlayNote(n, false);
      hideVoiceToast();
    };
    clearTimeout(vnToastTimer);
    vnToastTimer = setTimeout(hideVoiceToast, 6500);
  }

  function hideVoiceToast() {
    var el = $("vnToast");
    if (!el) return;
    el.classList.remove("on");
    el.hidden = true;
    el.onclick = null;
    clearTimeout(vnToastTimer);
  }

  function roomPublish(blob, dur, sender, wave) {
    if (ONLINE.game) { roomPublishOnline(blob, dur, sender, wave); return; }
    if (!ROOM.on || !ROOM.code) return;
    if (!ROOM.host && !(ROOM.conn && ROOM.conn.open)) { toast("Phòng chưa kết nối"); return; }
    var si = state.players.indexOf(sender);
    var msg = {
      t: "voice",
      id: uid(),
      from: sender.name || "Khách",
      dur: Math.round(dur * 10) / 10,
      seat: seatOf(sender, si),
      color: sender.color || 0,
      wave: (wave || []).slice(-24).map(function (v) { return Math.round(v * 100) / 100; }),
      mime: String(blob.type || "audio/webm"),
      buf: null
    };
    var send = function (buf) {
      if (!buf) { toast("Không gửi được lên phòng thoại"); return; }
      msg.buf = buf;
      if (ROOM.host) {
        ROOM.conns.forEach(function (c) {
          if (!c.open) return;
          if (ONLINE.game && !ONLINE.peers[c.peer]) return;
          try {
            c.send({
              t: msg.t, id: msg.id, from: msg.from, dur: msg.dur,
              seat: msg.seat, color: msg.color, wave: msg.wave,
              mime: msg.mime, buf: buf.slice(0)
            });
          } catch (e) {}
        });
      } else if (ROOM.conn && ROOM.conn.open) {
        try { ROOM.conn.send(msg); } catch (e) {}
      }
    };
    if (blob.arrayBuffer) blob.arrayBuffer().then(send).catch(function () { send(null); });
    else {
      try {
        var fr = new FileReader();
        fr.onload = function () { send(fr.result); };
        fr.onerror = function () { send(null); };
        fr.readAsArrayBuffer(blob);
      } catch (e) { send(null); }
    }
  }

  function roomPublishOnline(blob, dur, sender, wave) {
    if (!MQ.connected) { toast("Chưa kết nối máy chủ game"); return; }
    if (!sender) return;
    if (blob.size > 480 * 1024) { toast("Tin nhắn quá dài — ghi ngắn hơn"); return; }
    var si = state.players.indexOf(sender);
    var meta = {
      t: "voice",
      id: uid(),
      senderId: MQ.id,
      from: sender.name || "Khách",
      dur: Math.round(dur * 10) / 10,
      seat: seatOf(sender, si),
      color: sender.color || 0,
      wave: (wave || []).slice(-24).map(function (v) { return Math.round(v * 100) / 100; }),
      mime: String(blob.type || "audio/webm")
    };
    var fr = new FileReader();
    fr.onload = function () {
      var b64 = String(fr.result || "").split(",")[1] || "";
      if (!b64 || b64.length > 700000) { toast("Tin nhắn quá dài — ghi ngắn hơn"); return; }
      meta.b64 = b64;
      mqttPublish(MQ_VOICE, meta);
      toast("Đã gửi tin nhắn thoại");
    };
    fr.onerror = function () { toast("Không gửi được tin nhắn thoại"); };
    fr.readAsDataURL(blob);
  }

  function mqttOnVoice(msg) {
    if (!msg) return;
    if (msg.t === "clip") { clipIncoming(msg); return; }
    if (msg.t !== "voice" || !msg.b64 || !msg.id) return;
    if (msg.senderId && msg.senderId === MQ.id) return;
    if (!ONLINE.game) return;
    if (ROOM.seen[msg.id]) return;
    ROOM.seen[msg.id] = 1;
    var bin;
    try { bin = atob(msg.b64); } catch (e) { return; }
    var u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    if (u8.length > 700 * 1024) return;
    roomAddNote({
      t: "voice", id: msg.id, from: msg.from, dur: msg.dur, seat: msg.seat,
      color: msg.color, wave: msg.wave, mime: msg.mime, buf: u8.buffer
    });
  }

  function roomCopy(txt) {
    var done = function () { toast("Đã chép mã phòng " + txt); };
    var fallback = function () {
      try {
        var t = document.createElement("textarea");
        t.value = txt;
        t.style.position = "fixed";
        t.style.opacity = "0";
        document.body.appendChild(t);
        t.select();
        document.execCommand("copy");
        document.body.removeChild(t);
        done();
      } catch (e) { toast("Mã phòng: " + txt); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(fallback);
    } else fallback();
  }

  function openRoomModal() {
    var on = !!ROOM.on;
    var code = on ? ROOM.code : (roomSavedCode() || roomNewCode());
    if (!on) ROOM.code = code;
    var html =
      '<button class="close" type="button" data-close aria-label="Đóng">×</button>' +
      "<h3>Phòng thoại</h3>" +
      '<p class="pick-note">Cả nhà mở cùng một mã phòng để nghe nhau. Máy đầu tiên bật sẽ giữ phòng; các máy khác vào cùng mã. Âm thanh truyền trực tiếp giữa các máy (WebRTC), không lưu trên máy chủ. Nên dùng cùng Wi-Fi.</p>' +
      '<div class="room-code"><input id="roomCode" value="' + esc(code) + '" maxlength="6" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Mã phòng"' + (on ? " readonly" : "") + ">" +
      (on ? "" : '<button type="button" data-room="new">Mã mới</button>') + "</div>" +
      (on ? '<p class="pick-note">Đang nghe phòng <b>' + esc(ROOM.code) + "</b> · " + (ROOM.host ? "máy này giữ phòng" : "đang vào phòng của máy khác") + ". Chép mã gửi cho người khác.</p>" : "") +
      '<div class="room-actions">' +
      '<button type="button" class="btn-gold" data-room="' + (on ? "off" : "on") + '">' + (on ? "Tắt phòng" : "Bật phòng thoại") + "</button>" +
      (on ? '<button type="button" data-room="copy">Chép mã</button>' : "") +
      "</div>" +
      '<p class="pick-note">Chỉ chia sẻ âm thanh, chưa đồng bộ ván chơi. Nếu máy giữ phòng thoát, bật lại phòng trên một máy. Trên iPhone, giữ trang mở để nghe tin mới.</p>';
    openModal(html);
    var input = $("roomCode");
    if (!input) return;
    input.addEventListener("input", function () {
      var at = input.selectionStart;
      input.value = roomCodeClean(input.value);
      try { input.setSelectionRange(at, at); } catch (e) {}
    });
    var codeRow = $("modal").querySelector(".room-code");
    if (codeRow) codeRow.addEventListener("click", function (e) {
      if (e.target.closest("[data-room=new]")) {
        input.value = roomNewCode();
        input.focus();
      }
    });
    var acts = $("modal").querySelector(".room-actions");
    if (!acts) return;
    acts.onclick = function (e) {
      var b = e.target.closest("[data-room]");
      if (!b) return;
      var act = b.getAttribute("data-room");
      if (act === "on") {
        var code2 = roomCodeClean(input.value);
        if (code2.length < 4) { toast("Mã phòng cần ít nhất 4 ký tự"); return; }
        roomOn(code2);
        closeModal();
        openVoice();
        toast("Đã bật phòng thoại " + code2);
      } else if (act === "off") {
        roomOff(false);
        openRoomModal();
      } else if (act === "copy") {
        roomCopy(ROOM.code || roomCodeClean(input.value));
      }
    };
  }

  function vnSender() {
    var p = VN.senderId ? playerById(VN.senderId) : null;
    return p || activePlayer() || state.players[0];
  }

  function vnFmt(sec) {
    var s = Math.max(0, Math.round(sec));
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }

  function vnPseudo(n) {
    var out = [], seed = 0;
    for (var i = 0; i < String(n.id).length; i++) seed += String(n.id).charCodeAt(i);
    for (var k = 0; k < 26; k++) out.push(0.35 + Math.abs(Math.sin((k + seed) * 0.7)) * 0.65);
    return out;
  }

  function vnBarsHtml(n) {
    var src = n.wave && n.wave.length ? n.wave : vnPseudo(n);
    var out = [];
    for (var k = 0; k < 26; k++) {
      var a = Math.floor(k * src.length / 26);
      var b = Math.max(a + 1, Math.floor((k + 1) * src.length / 26));
      var m = 0;
      for (var j = a; j < b && j < src.length; j++) m = Math.max(m, src[j]);
      out.push(m);
    }
    var max = Math.max.apply(null, out) || 1;
    return out.map(function (v) { return '<i style="height:' + Math.max(4, Math.round(v / max * 24)) + 'px"></i>'; }).join("");
  }

  function vnRenderFrom() {
    var el = $("vnFrom");
    if (!el) return;
    var p = vnSender();
    var i = state.players.indexOf(p);
    el.innerHTML = '<img src="' + seatSrc(p, i) + '" alt="" style="--c:' + COLORS[p.color] + '">' +
      "<span>Gửi: " + esc(p.name) + "</span><i>▾</i>";
  }

  function vnRenderWhoRow() {
    var box = $("vnWhoRow");
    if (!box) return;
    box.innerHTML = state.players.map(function (p, i) {
      return '<button type="button" class="vn-who' + (p.id === VN.senderId ? " on" : "") + '" data-vnwho="' + p.id + '" title="' + esc(p.name) + '" style="--c:' + COLORS[p.color] + '"><img src="' + seatSrc(p, i) + '" alt="' + esc(p.name) + '"></button>';
    }).join("");
  }

  function vnRender() {
    var list = $("vnList");
    if (!list) return;
    if (!VN.notes.length) {
      list.innerHTML = '<p class="vn-empty">Chưa có tin nhắn.<br>Giữ nút micro để gửi lời nhắn.</p>';
      return;
    }
    list.innerHTML = VN.notes.map(function (n) {
      var p = n.remote ? null : (playerById(n.playerId) || state.players[0]);
      var i = p ? state.players.indexOf(p) : -1;
      var name = p ? p.name : (n.fromName || "Khách");
      var color = p ? COLORS[p.color] : COLORS[(Number(n.fromColor) || 0) % COLORS.length];
      var av = p ? seatSrc(p, i) : "assets/seats/" + (SEATS.indexOf(n.fromSeat) >= 0 ? n.fromSeat : SEATS[0]) + ".svg";
      return '<div class="vn-bub" data-note="' + n.id + '" style="--c:' + color + '">' +
        '<img class="vn-av" src="' + av + '" alt="">' +
        '<div class="vn-body"><span class="vn-name">' + esc(name) + "</span>" +
        '<div class="vn-row">' +
        '<button type="button" class="vn-play" data-play="' + n.id + '" aria-label="Phát"><i class="vn-tri"></i></button>' +
        '<span class="vn-wave">' + vnBarsHtml(n) + "</span>" +
        '<span class="vn-dur">' + vnFmt(n.dur) + "</span>" +
        "</div></div></div>";
    }).join("");
    list.scrollTop = list.scrollHeight;
  }

  function vnPlayingUI() {
    document.querySelectorAll(".vn-play").forEach(function (b) {
      var on = VN.audio && VN.playingId === b.getAttribute("data-play") && !VN.audio.paused;
      b.classList.toggle("pause", on);
    });
  }

  function vnProgress(id, p) {
    var bub = document.querySelector('.vn-bub[data-note="' + id + '"]');
    if (!bub) return;
    var bars = bub.querySelectorAll(".vn-wave i");
    for (var i = 0; i < bars.length; i++) bars[i].classList.toggle("on", i / bars.length < p);
  }

  function vnStopAudio() {
    if (VN.audio) {
      try { VN.audio.pause(); } catch (e) {}
      VN.audio = null;
    }
    VN.playingId = null;
    document.querySelectorAll(".vn-wave i").forEach(function (b) { b.classList.remove("on"); });
    vnPlayingUI();
  }

  function vnPlayNote(n, auto) {
    if (!n) return;
    if (ROOM.call.on && !auto) { toast("Đang nói chuyện — tắt trước khi nghe tin nhắn"); return; }
    vnStopAudio();
    var a = ROOM.audio || new Audio();
    a.preload = "auto";
    a.src = n.url;
    VN.audio = a;
    VN.playingId = n.id;
    a.onplay = vnPlayingUI;
    a.onpause = vnPlayingUI;
    a.onended = function () {
      vnProgress(n.id, 0);
      VN.audio = null;
      VN.playingId = null;
      vnPlayingUI();
    };
    a.ontimeupdate = function () {
      var d = a.duration || n.dur || 1;
      vnProgress(n.id, Math.min(1, a.currentTime / d));
    };
    var p = a.play();
    if (p && p.catch) p.catch(function () {
      if (!auto) toast("Không phát được tin nhắn");
      vnStopAudio();
    });
    vnPlayingUI();
  }

  function vnToggle(id) {
    if (ROOM.call.on) { toast("Đang nói chuyện — tắt trước khi nghe tin nhắn"); return; }
    var n = null;
    VN.notes.forEach(function (x) { if (x.id === id) n = x; });
    if (!n) return;
    if (VN.audio && VN.playingId === id) {
      if (VN.audio.paused) VN.audio.play(); else VN.audio.pause();
      vnPlayingUI();
      return;
    }
    vnPlayNote(n, false);
  }

  function vnLiveBars() {
    var box = $("vnBars");
    if (!box) return;
    var w = VN.wave.slice(-18);
    box.innerHTML = w.map(function (v) { return '<i style="height:' + Math.max(3, Math.round(v * 18)) + 'px"></i>'; }).join("");
  }

  function vnTick() {
    var dur = (performance.now() - VN.start) / 1000;
    $("vnTime").textContent = vnFmt(dur);
    if (dur >= 60) vnStop(false);
  }

  function vnPrimeAudio() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!VN.actx) VN.actx = new AC();
      if (VN.actx.state === "suspended") VN.actx.resume();
    } catch (e) {}
  }

  function vnMeter() {
    try {
      if (!VN.actx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        VN.actx = new AC();
      }
      if (VN.actx.state === "suspended") VN.actx.resume();
      var src = VN.actx.createMediaStreamSource(VN.stream);
      VN.analyser = VN.actx.createAnalyser();
      VN.analyser.fftSize = 256;
      src.connect(VN.analyser);
    } catch (e) { VN.analyser = null; }
    VN.meter = setInterval(function () {
      if (!VN.analyser) return;
      var buf = new Uint8Array(VN.analyser.fftSize);
      VN.analyser.getByteTimeDomainData(buf);
      var sum = 0;
      for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; }
      var lvl = Math.min(1, Math.sqrt(sum / buf.length) * 4.5);
      VN.wave.push(lvl);
      vnLiveBars();
    }, 90);
  }

  function vnStopStream() {
    if (VN.stream) {
      VN.stream.getTracks().forEach(function (t) { t.stop(); });
      VN.stream = null;
    }
  }

  function vnStart() {
    if (VN.rec) return;
    if (ROOM.call.on) { toast("Đang nói chuyện — tắt trước khi gửi tin nhắn"); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast("Máy không hỗ trợ ghi âm"); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      VN.stream = stream;
      if (!VN.holding) { vnStopStream(); toast("Giữ nút micro để ghi"); return; }
      var types = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
      var mime = "";
      for (var i = 0; i < types.length; i++) {
        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { mime = types[i]; break; }
      }
      try {
        VN.rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      } catch (e) {
        vnStopStream();
        toast("Không ghi âm được trên máy này");
        return;
      }
      VN.chunks = [];
      VN.wave = [];
      VN.cancel = false;
      VN.start = performance.now();
      VN.rec.ondataavailable = function (e) { if (e.data && e.data.size) VN.chunks.push(e.data); };
      VN.rec.onstop = vnFinish;
      VN.rec.start(150);
      $("vnPanel").classList.add("rec");
      $("vnLive").hidden = false;
      $("vnLive").classList.remove("cancel");
      $("vnTime").textContent = "0:00";
      $("vnBars").innerHTML = "";
      $("vnCancelTxt").textContent = "Kéo lên để hủy";
      $("vnHint").textContent = "Đang ghi âm…";
      vnMeter();
      VN.timer = setInterval(vnTick, 100);
      Snd.click();
    }).catch(function () {
      toast("Cần quyền micro để ghi âm");
    });
  }

  function vnStop(cancelFlag) {
    VN.cancel = !!cancelFlag;
    if (!VN.rec) return;
    try { VN.rec.stop(); } catch (e) {}
    clearInterval(VN.timer);
    clearInterval(VN.meter);
    if (VN.actx) { try { VN.actx.close(); } catch (e) {} }
    VN.actx = null;
    VN.analyser = null;
    VN.timer = null;
    VN.meter = null;
    $("vnPanel").classList.remove("rec");
    $("vnLive").hidden = true;
    $("vnLive").classList.remove("cancel");
    $("vnHint").textContent = "Giữ để ghi âm · kéo lên để hủy";
    Snd.click();
  }

  function vnFinish() {
    var dur = (performance.now() - VN.start) / 1000;
    var type = (VN.rec && VN.rec.mimeType) || "audio/webm";
    var blob = new Blob(VN.chunks, { type: type });
    VN.rec = null;
    vnStopStream();
    if (VN.cancel || dur < 0.5 || blob.size < 300) {
      VN.chunks = [];
      VN.wave = [];
      return;
    }
    var sender = vnSender();
    var note = {
      id: uid(),
      playerId: sender.id,
      url: URL.createObjectURL(blob),
      dur: Math.min(60, dur),
      wave: VN.wave.slice(0, 240),
      at: Date.now()
    };
    VN.notes.push(note);
    if (ROOM.on || ONLINE.game) roomPublish(blob, note.dur, sender, note.wave);
    VN.chunks = [];
    VN.wave = [];
    vnRender();
  }

  function openVoice() {
    VN.open = true;
    $("vnPanel").hidden = false;
    VN.senderId = vnSender().id;
    roomUnlockAudio();
    vnRenderFrom();
    vnRenderWhoRow();
    vnRenderRoom();
    vnRender();
  }

  function closeVoice() {
    VN.open = false;
    $("vnPanel").hidden = true;
    if (VN.rec) vnStop(true);
    VN.holding = false;
    vnStopAudio();
  }

  function bindVoice() {
    var panel = $("vnPanel");
    if (!panel) return;
    $("vnClose").onclick = closeVoice;
    $("vnFrom").onclick = function () {
      var p = vnSender();
      var i = state.players.indexOf(p);
      VN.senderId = state.players[(i + 1) % state.players.length].id;
      vnRenderFrom();
      vnRenderWhoRow();
    };
    $("vnWhoRow").onclick = function (e) {
      var b = e.target.closest("[data-vnwho]");
      if (!b) return;
      VN.senderId = b.getAttribute("data-vnwho");
      vnRenderFrom();
      vnRenderWhoRow();
    };
    $("vnList").onclick = function (e) {
      var b = e.target.closest("[data-play]");
      if (b) vnToggle(b.getAttribute("data-play"));
    };
    var mic = $("vnMic");
    mic.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      VN.holding = true;
      VN.pointerY = e.clientY;
      vnPrimeAudio();
      roomUnlockAudio();
      try { mic.setPointerCapture(e.pointerId); } catch (err) {}
      vnStart();
    });
    window.addEventListener("pointermove", function (e) {
      if (!VN.rec) return;
      VN.cancel = (e.clientY - VN.pointerY) < -60;
      $("vnLive").classList.toggle("cancel", VN.cancel);
      $("vnCancelTxt").textContent = VN.cancel ? "Thả để hủy" : "Kéo lên để hủy";
    });
    window.addEventListener("pointerup", function () {
      if (!VN.holding) return;
      VN.holding = false;
      if (VN.rec) vnStop(VN.cancel);
    });
    window.addEventListener("pointercancel", function () {
      if (!VN.holding) return;
      VN.holding = false;
      if (VN.rec) vnStop(true);
    });
    mic.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    var rb = $("vnRoomBtn");
    if (rb) rb.onclick = function () {
      if (ROOM.on) roomOff(false);
      else openRoomModal();
    };
  }

  function confetti() {
    if (reduceMotion) return;
    var c = $("fx");
    var ctx = c.getContext("2d");
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    var colors = ["#e2b45c", "#e23d3d", "#fff6e0", "#f08a14", "#f6c1d0", "#8ddea8"];
    var bits = [];
    for (var i = 0; i < 80; i++) {
      bits.push({
        x: Math.random() * c.width,
        y: -20 - Math.random() * 240,
        r: 4 + Math.random() * 6,
        v: 2.2 + Math.random() * 3.2,
        c: colors[i % colors.length],
        s: Math.random() * 4
      });
    }
    var n = 0;
    function frame() {
      ctx.clearRect(0, 0, c.width, c.height);
      bits.forEach(function (b) {
        b.y += b.v;
        b.x += Math.sin((b.y + b.s) / 18);
        ctx.fillStyle = b.c;
        ctx.fillRect(b.x, b.y, b.r, b.r * 0.62);
      });
      if (++n < 100) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, c.width, c.height);
    }
    frame();
  }

  function openModal(html) {
    var m = $("modal");
    m.innerHTML = '<div class="sheet">' + html + "</div>";
    m.hidden = false;
    var closes = m.querySelectorAll("[data-close]");
    for (var i = 0; i < closes.length; i++) closes[i].addEventListener("click", closeModal);
    m.onclick = function (e) { if (e.target === m) closeModal(); };
    if (LANG === "en") langApplyNow();
  }
  function closeModal() {
    $("modal").hidden = true;
    $("modal").innerHTML = "";
  }

  function rulesHtml() {
    var faces = FACES.map(function (f) {
      return '<img src="' + f.face + '" alt="' + f.name + '">';
    }).join("");
    if (LANG === "en") return rulesEnHtml(faces);
    return (
      '<button class="close" type="button" data-close aria-label="Đóng">×</button>' +
      "<h3>Cách chơi</h3>" +
      '<div class="rule-faces">' + faces + "</div>" +
      "<ol>" +
      "<li>Mỗi người một màu và một túi xu. Xu này chỉ để chơi trong nhà.</li>" +
      "<li>Cả nhà thương lượng ai làm Cái. Vào ⋯ → Đổi người làm cái, trước lúc có xu trên bàn.</li>" +
      "<li>Cái lắc trước. Đĩa nằm giữa bàn, úp lại. Rồi mới đặt xu.</li>" +
      "<li>Mỗi lần chạm linh vật là thêm 1 đồng 1 đô, mỗi người một đống riêng. Chạm đống đồng của mình để bớt 1 đồng. Xong thì chạm vào cái tô để mở.</li>" +
      "<li>Trùng 1 mặt: thắng đúng số xu đã đặt. Trùng 2: thắng gấp đôi. Trùng 3: thắng gấp ba. Không trùng: mất số xu đó.</li>" +
      "<li>Người mới vào giữa ván: vào ⋯ → Người mới tham gia, nhận đúng số xu ban đầu.</li>" +
      "<li>Muốn nhắn nhau: vào ⋯ → Tin nhắn thoại, giữ micro để ghi, kéo lên để hủy.</li>" +
      "<li>Hết xu thì vào ⋯ → Mượn xu. Có xu thì vào ⋯ → Trả nợ.</li>" +
      "</ol>" +
      "<p>Máy chọn mặt ngẫu nhiên, không thiên vị ai.</p>"
    );
  }

  function rulesEnHtml(faces) {
    return (
      '<button class="close" type="button" data-close aria-label="Đóng">×</button>' +
      "<h3>How to play</h3>" +
      '<div class="rule-faces">' + faces + "</div>" +
      "<ol>" +
      "<li>Each player gets a colour and a purse of coins. The coins are only for playing at home.</li>" +
      "<li>The family agrees who is the Banker. Use ⋯ → Change banker before any coins are on the table.</li>" +
      "<li>The Banker shakes first. The bowl sits in the middle, face down. Then everyone bets.</li>" +
      "<li>Each tap on an animal adds one $1 coin; each player has their own pile. Tap your own pile to take one back. When done, tap the bowl to open it.</li>" +
      "<li>One match pays 1× your bet. Two matches pay 2×. Three matches pay 3×. No match loses the bet.</li>" +
      "<li>Joining mid-game: use ⋯ → Add a player; they get the starting coins.</li>" +
      "<li>To leave a message: ⋯ → Voice notes, hold the mic to record, slide up to cancel.</li>" +
      "<li>Out of coins: ⋯ → Borrow coins. With coins: ⋯ → Repay.</li>" +
      "</ol>" +
      "<p>The dice are random and never favour anyone.</p>"
    );
  }

  function historyHtml() {
    if (!state.history.length) {
      return '<button class="close" type="button" data-close>×</button><h3>Các ván đã chơi</h3><p>Chưa có ván nào.</p>';
    }
    var items = state.history.slice().reverse().map(function (h) {
      var dice = h.dice.map(function (id) {
        return '<img src="' + faceOf(id).face + '" alt="' + faceOf(id).name + '">';
      }).join("");
      var lines = h.rows.map(function (r) {
        var cls = r.delta > 0 ? "up" : r.delta < 0 ? "down" : "";
        var sign = r.delta > 0 ? "+" : "";
        return "<div>" + esc(r.name) + ' <b class="' + cls + '">' + sign + r.delta + "</b></div>";
      }).join("");
      return '<div class="hist-item"><div class="hist-dice">' + dice + "</div><div><b>Ván " + h.round + "</b>" + lines + "</div></div>";
    }).join("");
    return '<button class="close" type="button" data-close>×</button><h3>Các ván đã chơi</h3><div class="hist">' + items + "</div>";
  }

  function guestMenuHtml() {
    var me = playerById(ONLINE.me);
    return (
      '<button class="close" type="button" data-close>×</button><h3>' + esc(me ? me.name : "Khách") + " · khách</h3>" +
      '<div class="menu-list">' +
      '<button type="button" data-act="voice-note">Tin nhắn thoại' + (VN.notes.length ? " · " + VN.notes.length : "") + "</button>" +
      '<button type="button" data-act="sound">Âm thanh: ' + (state.sound ? "Bật" : "Tắt") + "</button>" +
      '<button type="button" data-act="voice">Giọng đọc: ' + esc(voiceLabel()) + "</button>" +
      '<button type="button" data-act="style">Kiểu đọc: ' + voiceStyleLabel() + "</button>" +
      '<button type="button" data-act="full">Toàn màn hình</button>' +
      '<button type="button" data-act="fit">Kiểu bàn: ' + (state.fit === "cover" ? "Tràn viền" : "Trọn bàn") + "</button>" +
      '<button type="button" data-act="hist">Xem các ván</button>' +
      '<button type="button" data-act="rules">Cách chơi</button>' +
      '<button type="button" data-act="lang">' + (LANG === "en" ? "Language: Tiếng Việt" : "Ngôn ngữ: English") + "</button>" +
      '<button type="button" class="menu-danger" data-act="leave">Rời game</button>' +
      "</div>" +
      '<p class="menu-ver">Bản ' + GAME_VERSION + "</p>"
    );
  }

  function menuHtml() {
    if (ONLINE.active && !ONLINE.host) return guestMenuHtml();
    var p = activePlayer();
    var owed = debtTo(p.id);
    return (
      '<button class="close" type="button" data-close>×</button><h3>Bàn chơi</h3>' +
      '<div class="menu-list">' +
      '<button type="button" data-act="join">Người mới tham gia</button>' +
      '<button type="button" data-act="voice-note">Tin nhắn thoại' + (VN.notes.length ? " · " + VN.notes.length : "") + "</button>" +
      (ONLINE.game ? "" : '<button type="button" data-act="room">Phòng thoại: ' + (ROOM.on ? "Đang bật · " + ROOM.code : "Tắt") + "</button>") +
      '<button type="button" data-act="online">Chơi online: ' + (ONLINE.host ? "Đang bật · " + Object.keys(ONLINE.peers).length + " khách" : (ONLINE.claiming ? "Đang kết nối…" : "Bật")) + "</button>" +
      '<button type="button" data-act="bank">Đổi người làm cái</button>' +
      '<button type="button" data-act="borrow">Mượn xu</button>' +
      (owed ? '<button type="button" data-act="repay">Trả nợ cho ' + esc(p.name) + "</button>" : "") +
      '<button type="button" data-act="undo">Hoàn đồng vừa đặt</button>' +
      '<button type="button" data-act="clear">Xóa đồng của ' + esc(p.name) + "</button>" +
      '<button type="button" data-act="repeat">Đặt giống ván trước</button>' +
      '<button type="button" data-act="sound">Âm thanh: ' + (state.sound ? "Bật" : "Tắt") + "</button>" +
      '<button type="button" data-act="voice">Giọng đọc: ' + esc(voiceLabel()) + "</button>" +
      '<button type="button" data-act="style">Kiểu đọc: ' + voiceStyleLabel() + "</button>" +
      '<button type="button" data-act="full">Toàn màn hình</button>' +
      '<button type="button" data-act="fit">Kiểu bàn: ' + (state.fit === "cover" ? "Tràn viền" : "Trọn bàn") + "</button>" +
      '<button type="button" data-act="rename">Đổi tên ' + esc(p.name) + "</button>" +
      '<button type="button" data-act="gift">Cho ' + esc(p.name) + " thêm 50 xu</button>" +
      '<button type="button" data-act="giftall">Cho tất cả thêm 50 xu</button>' +
      (state.mode === "rotate" ? '<button type="button" data-act="pass">Nhường cái</button>' : "") +
      '<button type="button" data-act="speak">' + (state.speak ? "Tắt" : "Bật") + " đọc kết quả</button>" +
      '<button type="button" data-act="hist">Xem các ván</button>' +
      '<button type="button" data-act="rules">Cách chơi</button>' +
      '<button type="button" data-act="lang">' + (LANG === "en" ? "Language: Tiếng Việt" : "Ngôn ngữ: English") + "</button>" +
      '<button type="button" data-act="new">Ván mới từ đầu</button>' +
      '<button type="button" class="menu-danger" data-act="wipe">Xóa toàn bộ game…</button>' +
      '<button type="button" data-act="home">Về trang đầu</button>' +
      "</div>" +
      '<p class="menu-ver">Bản ' + GAME_VERSION + "</p>"
    );
  }

  function voiceLabel() {
    var v = pickViVoice();
    if (!v) return "Tự động";
    return (v.name || "").replace(/^Microsoft\s+|^Google\s+/i, "").replace(/\s*-\s*Vietnamese.*$/i, "");
  }

  function openVoicePicker() {
    var vs = viVoices();
    if (!vs.length) { toast("Máy chưa có giọng tiếng Việt"); return; }
    openModal(
      '<button class="close" type="button" data-close>×</button><h3>Giọng đọc</h3>' +
      '<p class="pick-note">Giọng vùng miền phụ thuộc giọng đã cài trên máy. Muốn Đà Nẵng, chọn giọng nữ miền Trung nếu có; kiểu đọc miền Trung chỉ đổi cách nói. Chạm một giọng để nghe thử.</p>' +
      '<div class="menu-list">' +
      '<button type="button" data-voice="-1">Tự động (ưu tiên giọng nữ)</button>' +
      vs.map(function (v, i) {
        var female = /hoaimy|hoài my|linh|mai|thảo|thao|lan|hương|huong|ngọc|ngoc|female|nữ/i.test(v.name || "");
        return '<button type="button" data-voice="' + i + '">' + esc(v.name) + (female ? " · nữ" : "") + "</button>";
      }).join("") +
      "</div>"
    );
    $("modal").querySelector(".menu-list").onclick = function (e) {
      var b = e.target.closest("[data-voice]");
      if (!b) return;
      var i = Number(b.getAttribute("data-voice"));
      state.voiceName = i >= 0 ? vs[i].name : "";
      closeModal();
      save();
      say(voicePreview(), true);
    };
  }

  function paintHome() {
    var saved = load();
    var resume = $("btnResume");
    if (!resume) return;
    resume.hidden = !saved;
    if (saved) resume.textContent = "Chơi tiếp";
    var join = $("btnJoin");
    if (join) join.hidden = !saved;
    var fresh = $("btnNew");
    if (fresh) {
      fresh.classList.toggle("btn-gold", !saved);
      fresh.classList.toggle("btn-cream", !!saved);
    }
    var online = $("btnOnline");
    if (online) {
      online.hidden = !(!ONLINE.active && !ONLINE.pending);
      online.textContent = ONLINE.available ? "Có game đang mở · Tham gia" : "Tìm game đang mở";
    }
    if (LANG === "en") langApplyNow();
  }

  function paintSetup() {
    var rows = state.players.map(function (p, i) {
      return (
        '<div class="prow">' +
        '<button type="button" data-seat="' + i + '" title="Đổi biểu tượng"><img src="' + seatSrc(p, i) + '" alt=""></button>' +
        '<input data-name="' + p.id + '" value="' + esc(p.name) + '" maxlength="14" autocomplete="off">' +
        '<button type="button" class="swatch" data-color="' + i + '" style="background:' + COLORS[p.color] + '" title="Đổi màu"></button>' +
        (state.players.length > 1 ? '<button type="button" class="icon-btn" data-del="' + i + '" aria-label="Xóa">×</button>' : "") +
        "</div>"
      );
    }).join("");
    var coins = STARTS.map(function (n) {
      return '<button type="button" class="choice' + (state.startCoins === n ? " on" : "") + '" data-start="' + n + '">' + n + " xu</button>";
    }).join("");
    $("setupCard").innerHTML =
      "<h2>Ai cùng chơi?</h2>" +
      '<p class="setup-lead">Chạm biểu tượng để đổi. Mỗi người một màu.</p>' +
      '<div class="plist">' + rows + "</div>" +
      (state.players.length < 6 ? '<button type="button" class="add-p" id="addP">+ Thêm người</button>' : "") +
      '<div class="label">Xu bắt đầu</div><div class="choices">' + coins + "</div>" +
      '<div class="label">Cách làm cái</div>' +
      '<div class="mode-grid">' +
      '<button type="button" class="mode' + (state.mode === "rotate" ? " on" : "") + '" data-mode="rotate"><b>Cùng làm cái</b><span>Mỗi ván đổi một người lắc. Ai cũng được làm cái.</span></button>' +
      '<button type="button" class="mode' + (state.mode === "house" ? " on" : "") + '" data-mode="house"><b>Máy làm cái</b><span>Cả nhà cùng đặt, máy trả thưởng. Hợp khi trẻ còn nhỏ.</span></button>' +
      "</div>" +
      '<div class="setup-actions">' +
      '<button type="button" class="btn-ghost" id="setupBack" style="color:#6e1c16;border-color:#e6d3ae;background:#fff">Quay lại</button>' +
      '<button type="button" class="btn-gold" id="setupGo">Bắt đầu</button>' +
      "</div>";
    if (LANG === "en") langApplyNow();
  }

  function readNames() {
    document.querySelectorAll("[data-name]").forEach(function (el) {
      var p = playerById(el.getAttribute("data-name"));
      if (p) p.name = el.value.trim() || p.name;
    });
  }

  function buildHits() {
    var box = $("hits");
    box.innerHTML = BOARD.map(function (id) {
      var f = faceOf(id);
      return '<button type="button" class="cell" data-face="' + id + '" aria-label="Đặt vào ' + f.name + '">' +
        '<span class="toks"></span></button>';
    }).join("");
  }

  function paintBets() {
    var counts = {};
    (state.dice || []).forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    document.querySelectorAll(".cell").forEach(function (cell) {
      var id = cell.getAttribute("data-face");
      var toks = cell.querySelector(".toks");
      var html = "";
      state.players.forEach(function (p) {
        var amt = (state.bets[p.id] || {})[id] || 0;
        if (amt) html += coinPile(p, id, amt);
      });
      toks.innerHTML = html;
      var n = counts[id] || 0;
      cell.classList.toggle("hot", n > 0 && state.phase === "reveal");
    });
    state._pop = null;
    placePiles();
  }

  function coinPile(p, face, amt) {
    var pop = state._pop && state._pop.id === p.id && state._pop.face === face;
    var html = '<button type="button" class="pile" data-back="' + p.id + '" data-face="' + face + '" style="--c:' + COLORS[p.color] + '" aria-label="' + amt + '">';
    for (var i = 0; i < amt; i++) {
      var x = (Math.random() * 2.6 - 1.3).toFixed(1);
      var r = (Math.random() * 11 - 5.5).toFixed(1);
      var last = pop && i === amt - 1;
      html += '<i class="usd' + (last ? " in" : "") + '" style="--x:' + x + 'px;--r:' + r + 'deg;z-index:' + (i + 1) + '"></i>';
    }
    return html + "</button>";
  }
  function placePiles() {
    var stage = $("stage");
    if (!stage) return;
    var dish = stage.getBoundingClientRect();
    if (!dish.width) return;
    var cx = dish.left + dish.width / 2;
    var cy = dish.top + dish.height / 2;
    var R = dish.width / 2 + 18;
    document.querySelectorAll(".cell").forEach(function (cell) {
      var r = cell.getBoundingClientRect();
      var toks = cell.querySelector(".toks");
      if (!toks || !r.width) return;
      var dx = (r.left + r.width / 2) - cx;
      var padY = r.height * 0.06;
      var bandTop = Math.max(r.top + padY, 8);
      var bandBottom = Math.min(r.bottom - padY, window.innerHeight - 8);
      if (bandBottom - bandTop < 50) {
        bandTop = Math.max(r.top + padY, 0);
        bandBottom = Math.min(r.bottom - padY, window.innerHeight);
      }
      var top, height;
      if (Math.abs(dx) < R) {
        var dy = Math.sqrt(R * R - dx * dx);
        var cutTop = cy - dy;
        var cutBottom = cy + dy;
        var above = Math.min(bandBottom, cutTop) - bandTop;
        var below = bandBottom - Math.max(bandTop, cutBottom);
        if (above >= below && above > 30) {
          top = bandTop;
          height = above;
        } else if (below > 30) {
          top = Math.max(bandTop, cutBottom);
          height = below;
        } else {
          top = bandTop;
          height = bandBottom - bandTop;
        }
      } else {
        top = bandTop;
        height = bandBottom - bandTop;
      }
      toks.style.top = (top - r.top) + "px";
      toks.style.height = height + "px";
      toks.style.bottom = "auto";
      var coin = 33;
      var sample = cell.querySelector(".usd");
      if (sample) coin = sample.getBoundingClientRect().width || 33;
      var maxRows = Math.max(1, Math.floor(height / (coin * 0.9)));
      cell.querySelectorAll(".pile").forEach(function (pile) {
        var n = pile.querySelectorAll(".usd").length;
        if (!n) return;
        var rows = Math.min(Math.ceil(Math.sqrt(n)), maxRows);
        var cols = Math.ceil(n / rows);
        var maxW = cols * coin * 0.9 + coin * 0.4;
        pile.style.maxWidth = Math.round(Math.min(maxW, r.width * 0.92)) + "px";
      });
    });
  }
  function debtTo(id) {
    return (state.debts || []).reduce(function (n, d) { return d.to === id ? n + d.amount : n; }, 0);
  }
  function paintPlayers() {
    var box = $("seats");
    if (!box) return;
    box.innerHTML = state.players.map(function (p, i) {
      var banker = isBankerIndex(i);
      var owed = debtTo(p.id);
      var shown = state._showOld && state._showOld[p.id] != null ? state._showOld[p.id] : p.coins;
      var crown = banker ? '<i class="crown">CÁI</i>' : "";
      var you = ONLINE.active && !ONLINE.host && p.id === ONLINE.me ? '<i class="you">BẠN</i>' : "";
      var on = ONLINE.active && !ONLINE.host ? p.id === ONLINE.me : i === state.active;
      var debt = owed ? '<i class="seat-debt">nợ ' + owed + "</i>" : "";
      return (
        '<button type="button" class="seat s' + (i % 6) + (on ? " on" : "") + (banker ? " banker" : "") + '" data-who="' + i + '">' +
        '<img class="seat-av" src="' + seatSrc(p, i) + '" alt="" style="--c:' + COLORS[p.color] + '">' +
        '<span class="seat-body">' +
        '<span class="seat-name">' + esc(p.name) + crown + you + "</span>" +
        '<span class="seat-coins"><i class="seat-coin"></i><b>' + shown + "</b>" + debt + "</span>" +
        "</span></button>"
      );
    }).join("");
    if (LANG === "en") langApplyNow();
  }

  function paintTray() {}

  function scatter() {
    var size = 29;
    var x0 = 34, x1 = 66;
    var y0 = 35, y1 = 63;
    var min = 31;
    var spots = [];
    var guard = 0;
    while (spots.length < 3 && guard < 600) {
      guard++;
      var x = x0 + Math.random() * (x1 - x0);
      var y = y0 + Math.random() * (y1 - y0);
      var ok = spots.every(function (s) { return Math.hypot(s.x - x, s.y - y) >= min; });
      if (ok) spots.push({ x: x, y: y, rot: Math.round(Math.random() * 30 - 15) });
    }
    if (spots.length < 3) {
      spots = [
        { x: 34, y: 63, rot: -12 },
        { x: 50, y: 35, rot: 4 },
        { x: 66, y: 63, rot: 11 }
      ];
      spots.forEach(function (s) { s.rot = Math.round(Math.random() * 30 - 15); });
    }
    return spots;
  }
  function layoutFits(L) {
    if (!L || L.length < 3) return false;
    var m = 1e9;
    for (var i = 0; i < 3; i++) {
      for (var j = i + 1; j < 3; j++) {
        if (L[i].x == null || L[j].x == null) return false;
        m = Math.min(m, Math.hypot(L[i].x - L[j].x, L[i].y - L[j].y));
      }
    }
    return m >= 30;
  }

  function renderDice() {
    var box = $("dice");
    if (!box) return;
    if (!state.dice || !state.dice.length || !state.layout || state.layout.length < 3 || state.layout[0].x == null) {
      box.innerHTML = "";
      return;
    }
    var size = 29;
    box.innerHTML = state.dice.map(function (id, i) {
      var s = state.layout[i];
      var f = faceOf(id);
      return '<img src="' + f.die + '" alt="' + f.name + '" style="left:' + (s.x - size / 2) + '%;top:' + (s.y - size / 2) + '%;width:' + size + '%;transform:rotate(' + s.rot + 'deg)">';
    }).join("");
  }
  function paintStage() {
    var stage = $("stage");
    if (!stage) return;
    if (!animating) {
      stage.classList.remove("shake", "opening", "open", "covered");
      stage.classList.add(state.phase === "reveal" ? "open" : "covered");
    }
    renderDice();
    var t = $("table");
    if (t) t.classList.toggle("can-open", !animating && !state._payout && (state.phase === "bet" || state.phase === "reveal"));
  }

  function paintPay() {}
  function paintHint() {}

  function paintTable() {
    paintPlayers();
    paintBets();
    paintStage();
  }

  function selectPlayer(i) {
    if (ONLINE.active && !ONLINE.host) { toast("Chỉ chủ game đổi người"); return; }
    if (state.phase !== "bet" || animating) return;
    if (isBankerIndex(i)) {
      toast(state.players[i].name + " đang làm cái, không đặt ván này");
      return;
    }
    state.active = i;
    paintPlayers();
    save();
  }

  function place(face) {
    if (ONLINE.active && !ONLINE.host) { onlineGuestBet(face); return; }
    var p = activePlayer();
    if (!p) return;
    placeFor(p.id, face);
  }

  function placeFor(id, face) {
    if (state.phase !== "bet" || animating) return;
    var p = playerById(id);
    if (!p) return;
    var idx = state.players.indexOf(p);
    if (state.mode === "rotate" && idx === state.banker) {
      toast(p.name + " đang làm cái");
      return;
    }
    var amt = 1;
    if (p.coins < amt) {
      toast(p.name + " không đủ xu");
      return;
    }
    var room = coverRoom();
    if (room < amt) {
      toast(room > 0 ? "Nhà cái chỉ còn trả được " + room + " xu" : "Nhà cái không đủ xu để nhận cược này");
      return;
    }
    p.coins -= amt;
    if (!state.bets[p.id]) state.bets[p.id] = {};
    state.bets[p.id][face] = (state.bets[p.id][face] || 0) + amt;
    state.log.push({ id: p.id, face: face, amt: amt });
    state._pop = { id: p.id, face: face };
    Snd.click();
    if (navigator.vibrate) navigator.vibrate(8);
    paintTable();
    save();
  }

  function takeBack(id, face, force) {
    if (ONLINE.active && !ONLINE.host) {
      if (id !== ONLINE.me) { toast("Chỉ bỏ đồng của mình"); return; }
      onlineGuestTake(face);
      return;
    }
    if (ONLINE.host && !force) {
      var gp = playerById(id);
      if (gp && gp.guest) { toast("Của " + gp.name + " — để họ tự bỏ"); return; }
    }
    if (state.phase !== "bet" || animating) return;
    var p = playerById(id);
    if (!p) return;
    var amt = (state.bets[id] || {})[face] || 0;
    if (!amt) return;
    p.coins += 1;
    state.bets[id][face] = amt - 1;
    if (state.bets[id][face] <= 0) delete state.bets[id][face];
    for (var i = state.log.length - 1; i >= 0; i--) {
      if (state.log[i].id === id && state.log[i].face === face) { state.log.splice(i, 1); break; }
    }
    Snd.click();
    paintTable();
    save();
  }

  function undo() {
    if (ONLINE.active && !ONLINE.host) return;
    if (state.phase !== "bet" || animating) return;
    var last = state.log.pop();
    if (!last) { toast("Chưa có xu nào để hoàn"); return; }
    var p = playerById(last.id);
    if (!p) return;
    state.bets[p.id][last.face] -= last.amt;
    if (state.bets[p.id][last.face] <= 0) delete state.bets[p.id][last.face];
    p.coins += last.amt;
    paintTable();
    save();
  }

  function clearMine() {
    if (ONLINE.active && !ONLINE.host) return;
    if (state.phase !== "bet" || animating) return;
    var p = activePlayer();
    var b = state.bets[p.id] || {};
    Object.keys(b).forEach(function (face) { p.coins += b[face]; });
    delete state.bets[p.id];
    state.log = state.log.filter(function (e) { return e.id !== p.id; });
    paintTable();
    save();
  }

  function repeatLast() {
    if (ONLINE.active && !ONLINE.host) return;
    if (state.phase !== "bet" || animating) return;
    var p = activePlayer();
    if (isBankerIndex(state.active)) { toast(p.name + " đang làm cái"); return; }
    var prev = state.lastBets[p.id];
    if (!prev || !Object.keys(prev).length) { toast("Ván trước " + p.name + " chưa đặt"); return; }
    clearMine();
    var keys = Object.keys(prev);
    for (var i = 0; i < keys.length; i++) {
      var face = keys[i];
      for (var k = 0; k < prev[face]; k++) {
        var before = p.coins;
        place(face);
        if (p.coins === before) { toast("Không đặt hết được như ván trước"); return; }
      }
    }
    paintTray();
  }

  function applyResult(dice) {
    var bnk = banker();
    var pack = computePayout(state.players, state.bets, dice, bnk ? bnk.id : null, state.mode);
    state.players.forEach(function (p) { p.coins += pack.credit[p.id] || 0; });
    if (bnk) bnk.coins += pack.bankerDisplay;
    var rows = [];
    if (bnk) {
      rows.push({ id: bnk.id, name: bnk.name, delta: pack.bankerDisplay, banker: true, why: pack.bankerDisplay >= 0 ? "nhận xu thua" : "trả thưởng" });
    }
    state.players.forEach(function (p) {
      if (bnk && p.id === bnk.id) return;
      var b = state.bets[p.id] || {};
      if (!Object.keys(b).length) return;
      var why = Object.keys(b).map(function (face) {
        var n = pack.count[face] || 0;
        if (!n) return faceOf(face).name + " mất " + b[face];
        return faceOf(face).name + " ×" + n + " thắng " + (b[face] * n);
      }).join(" · ");
      rows.push({ id: p.id, name: p.name, delta: pack.display[p.id] || 0, why: why });
    });
    state.result = { rows: rows, short: pack.short };
    state.history.push({ round: state.round, dice: dice.slice(), rows: rows.map(function (r) { return { name: r.name, delta: r.delta }; }) });
    if (state.history.length > 30) state.history.shift();
    state.lastBets = JSON.parse(JSON.stringify(state.bets));
    return pack;
  }

  function beginRound(isFirst) {
    if (ONLINE.active && !ONLINE.host) return;
    if (animating) return;
    animating = true;
    Snd.unlock();
    state._payout = false;
    state._showOld = null;
    if (!isFirst) state.round += 1;
    state.bets = {};
    state.log = [];
    state.result = null;
    state.dice = roll();
    state.layout = scatter();
    state.phase = "bet";
    var next = state.players.findIndex(function (p, i) { return !isBankerIndex(i); });
    if (next >= 0) state.active = next;
    paintTable();
    var stage = $("stage");
    stage.className = "dish shake";
    Snd.rattle();
    if (navigator.vibrate) navigator.vibrate([18, 36, 18, 36, 18]);
    setTimeout(function () {
      if (stage) stage.className = "dish covered";
      animating = false;
      paintTable();
      save();
    }, reduceMotion ? 180 : 1100);
  }
  function seatCenter(i) {
    var el = document.querySelector('.seat[data-who="' + i + '"]');
    if (!el) return null;
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, el: el };
  }

  function flashSeat(el, delay) {
    if (!el) return;
    setTimeout(function () {
      el.classList.add("receive");
      setTimeout(function () { el.classList.remove("receive"); }, 800);
    }, delay);
  }

  function flyCoins(from, to, n, delay) {
    var count = Math.min(n, 10);
    var base = delay || 0;
    for (var k = 0; k < count; k++) {
      (function (k) {
        setTimeout(function () {
          var img = document.createElement("img");
          img.src = "assets/coin-usd.png";
          img.className = "fly-coin";
          var x0 = from.x, y0 = from.y, x1 = to.x, y1 = to.y;
          img.style.left = (x0 - 15) + "px";
          img.style.top = (y0 - 15) + "px";
          document.body.appendChild(img);
          var mx = (x0 + x1) / 2 + (Math.random() * 70 - 35);
          var my = Math.min(y0, y1) - 70 - Math.random() * 60;
          var start = performance.now();
          var dur = 680 + Math.random() * 180;
          function step(t) {
            var p = Math.min(1, (t - start) / dur);
            var e = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
            var x = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * mx + e * e * x1;
            var y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * my + e * e * y1;
            img.style.transform = "translate(" + (x - x0) + "px," + (y - y0) + "px) rotate(" + (e * 260) + "deg)";
            if (p < 1) requestAnimationFrame(step);
            else {
              img.style.opacity = "0";
              setTimeout(function () { img.remove(); }, 200);
              if (k % 2 === 0 || k === count - 1) Snd.clink();
            }
          }
          requestAnimationFrame(step);
        }, base + k * 40);
      })(k);
    }
  }

  function flyMatPayout(pack, mat) {
    var bnk = banker();
    var bi = bnk ? state.players.indexOf(bnk) : -1;
    var house = { x: window.innerWidth / 2, y: 40, el: null };
    var bnkSeat = bi >= 0 ? seatCenter(bi) : house;
    if (!bnkSeat) return;
    mat.forEach(function (m) {
      var idx = -1;
      state.players.forEach(function (p, i) { if (p.id === m.id) idx = i; });
      if (idx < 0) return;
      var seat = seatCenter(idx);
      if (!seat) return;
      var hits = (pack.count && pack.count[m.face]) || 0;
      var n = m.n || 0;
      if (!n) return;
      if (hits) {
        flyCoins(m, seat, n, 0);
        var profit = n * hits;
        flyCoins(bnkSeat, seat, profit, 240);
        flashSeat(seat.el, 240 + Math.min(profit, 10) * 40 + 820);
      } else {
        flyCoins(m, bnkSeat, n, 0);
      }
    });
  }

  function openBowl() {
    if (ONLINE.active && !ONLINE.host) { toast("Chờ chủ game mở chén"); return; }
    if (animating || state._payout || state.phase !== "bet") return;
    if (!state.layout || state.layout.length < 3) state.layout = scatter();
    animating = true;
    renderDice();
    var stage = $("stage");
    var tbl = $("table");
    if (tbl) tbl.classList.remove("can-open");
    stage.className = "dish opening";
    Snd.clink();
    setTimeout(function () {
      var before = {};
      state.players.forEach(function (p) { before[p.id] = p.coins; });
      var mat = [];
      document.querySelectorAll(".cell .pile").forEach(function (el) {
        var r = el.getBoundingClientRect();
        var id = el.getAttribute("data-back");
        var face = el.getAttribute("data-face");
        mat.push({
          id: id,
          face: face,
          n: ((state.bets[id] || {})[face] || 0),
          x: r.left + r.width / 2,
          y: r.top + r.height / 2
        });
      });
      var pack = applyResult(state.dice);
      state.bets = {};
      state.phase = "reveal";
      state._showOld = before;
      state._payout = true;
      animating = false;
      if (stage) stage.className = "dish open";
      paintTable();
      document.querySelectorAll(".toks").forEach(function (t) { t.innerHTML = ""; });
      flyMatPayout(pack, mat);
      var won = pack.wins.some(function (w) { return w.paid > 0; });
      var triple = state.dice[0] === state.dice[1] && state.dice[1] === state.dice[2];
      if (triple || pack.wins.some(function (w) { return w.n === 3; })) { Snd.big(); confetti(); }
      else if (won) Snd.win();
      else Snd.lose();
      speak(state.dice);
      save();
      var waitMs = reduceMotion ? 400 : 1800;
      setTimeout(function () {
        state._showOld = null;
        state._payout = false;
        paintTable();
        save();
      }, waitMs);
    }, reduceMotion ? 180 : 980);
  }
  function shake() {
    if (ONLINE.active && !ONLINE.host) { toast("Chờ chủ game mở chén"); return; }
    if (animating || state._payout) return;
    if (state.phase === "reveal" || !state.dice || !state.dice.length) beginRound(state.round < 1);
    else openBowl();
  }
  function nextRound() {
    beginRound(false);
    paintTable();
    save();
  }

  function gift(i, amt) {
    if (ONLINE.active && !ONLINE.host) return;
    var p = state.players[i];
    if (!p) return;
    p.coins += amt;
    toast(p.name + " được thêm " + amt + " xu");
    paintTable();
    save();
  }

  function goFull() {
    if (!tryImmersive(false)) showInstall();
  }
  function lockLandscape() {
    try {
      if (screen.orientation && screen.orientation.lock) {
        var p = screen.orientation.lock("landscape");
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) {}
  }
  function tryImmersive(silent) {
    var el = document.documentElement;
    var fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!fn) { if (!silent) showInstall(); return false; }
    var already = document.fullscreenElement || document.webkitFullscreenElement;
    if (already) { lockLandscape(); return true; }
    try {
      var p = fn.call(el);
      if (p && p.then) p.then(lockLandscape).catch(function () { if (!silent) showInstall(); });
      else lockLandscape();
    } catch (e) {
      if (!silent) showInstall();
      return false;
    }
    return true;
  }
  function maybeImmersive() {
    var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
    if (!coarse || standalone) return;
    tryImmersive(true);
  }
  function screenOn(id) {
    var el = $(id);
    return !!(el && el.classList.contains("on"));
  }
  function syncRotate() {
    var el = $("rotate");
    if (!el) return;
    var want = window.innerHeight > window.innerWidth && !rotSkipped &&
      (screenOn("home") || screenOn("setup") || screenOn("table"));
    el.hidden = !want;
  }
  function showInstall() {
    var rot = $("rotate");
    if (rot) rot.hidden = true;
    openModal(
      '<button class="close" type="button" data-close>×</button><h3>Chơi hết màn hình</h3>' +
      "<ol><li>Bấm nút Chia sẻ của Safari hoặc Chrome.</li><li>Chọn Thêm vào Màn hình chính.</li><li>Mở biểu tượng Bầu Cua. Thanh trình duyệt sẽ mất.</li></ol>" +
      "<p>Trên Android, bấm Toàn màn hình sẽ tự xoay ngang. Trên iPhone/iPad, mở từ biểu tượng ngoài Màn hình chính để vào thẳng toàn màn hình.</p>"
    );
  }

  function bindSetup() {
    var card = $("setupCard");
    card.onchange = function (e) {
      if (e.target.matches("[data-name]")) readNames();
    };
    card.onclick = function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.id === "addP") {
        readNames();
        state.players.push(blankPlayer(state.players.length));
        state.players[state.players.length - 1].coins = state.startCoins;
        paintSetup();
        return;
      }
      if (t.id === "setupBack") { show("home"); paintHome(); return; }
      if (t.id === "setupGo") { maybeImmersive(); startFromSetup(); return; }
      if (t.hasAttribute("data-del")) {
        readNames();
        if (state.players.length <= (state.mode === "house" ? 1 : 2)) {
          toast(state.mode === "house" ? "Cần ít nhất 1 người" : "Cùng làm cái cần ít nhất 2 người");
          return;
        }
        state.players.splice(Number(t.getAttribute("data-del")), 1);
        paintSetup();
        return;
      }
      if (t.hasAttribute("data-color")) {
        var i = Number(t.getAttribute("data-color"));
        state.players[i].color = (state.players[i].color + 1) % COLORS.length;
        paintSetup();
        return;
      }
      if (t.hasAttribute("data-seat")) {
        var j = Number(t.getAttribute("data-seat"));
        var cur = SEATS.indexOf(seatOf(state.players[j], j));
        state.players[j].seat = SEATS[(cur + 1) % SEATS.length];
        paintSetup();
        return;
      }
      if (t.hasAttribute("data-start")) {
        state.startCoins = Number(t.getAttribute("data-start"));
        state.players.forEach(function (p) { p.coins = state.startCoins; });
        paintSetup();
        return;
      }
      if (t.hasAttribute("data-mode")) {
        state.mode = t.getAttribute("data-mode");
        if (state.mode === "rotate" && state.players.length < 2) {
          state.players.push(blankPlayer(state.players.length));
        }
        paintSetup();
      }
    };
  }

  function startFromSetup() {
    readNames();
    if (state.mode === "rotate" && state.players.length < 2) {
      toast("Cùng làm cái cần ít nhất 2 người");
      return;
    }
    state.players.forEach(function (p) {
      if (!p.name) p.name = "Người";
      p.coins = state.startCoins;
    });
    state.banker = 0;
    state.active = state.mode === "rotate" ? 1 : 0;
    state.bets = {};
    state.log = [];
    state.phase = "bet";
    state.dice = [];
    state.round = 1;
    state.history = [];
    state.lastBets = {};
    state.result = null;
    state.chip = state.startCoins >= 200 ? 10 : 5;
    state.debts = [];
    state.layout = [];
    state.round = 1;
    save();
    show("table");
    fitBoard();
    placePiles();
    beginRound(true);
    onlineHostStart();
  }

  function openPickBank() {
    if (animating) return;
    if (state.phase === "bet" && totalStakes()) {
      toast("Xóa xu trên bàn trước khi đổi cái");
      return;
    }
    openModal(
      '<button class="close" type="button" data-close>×</button><h3>Ai làm cái?</h3>' +
      '<div class="menu-list">' +
      state.players.map(function (p, i) {
        return '<button type="button" data-pick="' + i + '">' + esc(p.name) + (isBankerIndex(i) ? " · đang cái" : "") + "</button>";
      }).join("") + "</div>"
    );
    $("modal").querySelector(".menu-list").onclick = function (e) {
      var btn = e.target.closest("[data-pick]");
      if (!btn) return;
      closeModal();
      setBanker(Number(btn.getAttribute("data-pick")));
    };
  }
  function setBanker(i) {
    if (ONLINE.active && !ONLINE.host) { toast("Chỉ chủ game đổi cái"); return; }
    if (animating) return;
    if (state.phase === "bet" && totalStakes()) {
      toast("Xóa xu trên bàn trước khi đổi cái");
      return;
    }
    state.banker = i;
    if (state.active === i) {
      var next = state.players.findIndex(function (p, k) { return k !== i; });
      if (next >= 0) state.active = next;
    }
    toast(state.players[i].name + " làm cái");
    paintTable();
    save();
  }
  function openBorrow() {
    if (ONLINE.active && !ONLINE.host) return;
    var me = activePlayer();
    if (!me) return;
    var others = state.players.filter(function (p) { return p.id !== me.id && p.coins > 0; });
    if (!others.length) { toast("Không có ai còn xu để cho mượn"); return; }
    openModal(
      '<button class="close" type="button" data-close>×</button><h3>' + esc(me.name) + " mượn xu</h3>" +
      "<p>Chọn người cho mượn.</p><div class=\"menu-list\">" +
      others.map(function (p) {
        return '<button type="button" data-lend="' + p.id + '">' + esc(p.name) + " · " + p.coins + " xu</button>";
      }).join("") + "</div>"
    );
    $("modal").querySelector(".menu-list").onclick = function (e) {
      var btn = e.target.closest("[data-lend]");
      if (!btn) return;
      var fromId = btn.getAttribute("data-lend");
      var from = playerById(fromId);
      openModal(
        '<button class="close" type="button" data-close>×</button><h3>Mượn của ' + esc(from.name) + "</h3>" +
        '<div class="choices">' +
        [10, 20, 50, from.coins].filter(function (n, i, a) { return n > 0 && a.indexOf(n) === i && n <= from.coins; }).map(function (n) {
          return '<button type="button" class="choice" data-amt="' + n + '">' + (n === from.coins ? "Hết " + n : n) + "</button>";
        }).join("") + "</div>"
      );
      $("modal").onclick = function (ev) {
        if (ev.target === $("modal") || ev.target.closest("[data-close]")) { closeModal(); return; }
        var amtBtn = ev.target.closest("[data-amt]");
        if (!amtBtn) return;
        var amt = Number(amtBtn.getAttribute("data-amt"));
        if (from.coins < amt) { toast(from.name + " không đủ xu"); return; }
        from.coins -= amt;
        me.coins += amt;
        state.debts = state.debts || [];
        var row = state.debts.filter(function (d) { return d.from === from.id && d.to === me.id; })[0];
        if (row) row.amount += amt;
        else state.debts.push({ from: from.id, to: me.id, amount: amt });
        toast(me.name + " mượn " + amt + " xu của " + from.name);
        closeModal();
        paintTable();
        save();
      };
    };
  }
  function repay(i) {
    if (ONLINE.active && !ONLINE.host) { toast("Chỉ chủ game trả nợ"); return; }
    var p = state.players[i];
    if (!p) return;
    var row = (state.debts || []).filter(function (d) { return d.to === p.id && d.amount > 0; })[0];
    if (!row) return;
    var pay = Math.min(p.coins, row.amount);
    if (!pay) { toast(p.name + " chưa có xu để trả"); return; }
    var lender = playerById(row.from);
    p.coins -= pay;
    if (lender) lender.coins += pay;
    row.amount -= pay;
    state.debts = state.debts.filter(function (d) { return d.amount > 0; });
    toast(p.name + " trả " + pay + " xu" + (lender ? " cho " + lender.name : ""));
    paintTable();
    save();
  }
  function onTableClick(e) {
    var cai = e.target.closest("[data-cai]");
    if (cai) { setBanker(Number(cai.getAttribute("data-cai"))); return; }
    var back = e.target.closest("[data-repay]");
    if (back) { repay(Number(back.getAttribute("data-repay"))); return; }
    var giftBtn = e.target.closest(".gift");
    if (giftBtn) { gift(Number(giftBtn.getAttribute("data-gift")), 50); return; }
    var who = e.target.closest("[data-who]");
    if (who && who.closest("#seats")) { selectPlayer(Number(who.getAttribute("data-who"))); return; }
    var t = e.target.closest("button");
    if (!t) return;
    if (t.id === "dishHit") {
      if (ONLINE.active && !ONLINE.host) { toast("Chờ chủ game mở chén"); return; }
      Snd.unlock();
      if (state.phase === "reveal") {
        if (!state._payout && !animating) beginRound(false);
      } else openBowl();
      return;
    }
    if (t.classList.contains("cell")) { place(t.getAttribute("data-face")); return; }
    if (t.classList.contains("pile") || t.classList.contains("tok")) { takeBack(t.getAttribute("data-back"), t.getAttribute("data-face")); return; }
    if (t.id === "undo") undo();
    else if (t.id === "clearMine") clearMine();
    else if (t.id === "repeat") repeatLast();
    else if (t.id === "btnMenu") openMenu();
  }

  function openMenu() {
    if (state.phase === "bet") readNames();
    openModal(menuHtml());
    $("modal").querySelector(".menu-list").onclick = function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      var act = btn.getAttribute("data-act");
      if (act === "join") { closeModal(); openJoin(); }
      else if (act === "voice-note") { closeModal(); openVoice(); }
      else if (act === "room") { closeModal(); openRoomModal(); }
      else if (act === "online") {
        closeModal();
        if (ONLINE.host) onlineHostStop("Đã tắt chơi online");
        else if (ONLINE.claiming) toast("Đang kết nối…");
        else onlineHostStart();
      }
      else if (act === "leave") { closeModal(); onlineGuestQuit("Đã rời game"); }
      else if (act === "bank") { closeModal(); openPickBank(); }
      else if (act === "borrow") { closeModal(); openBorrow(); }
      else if (act === "repay") { closeModal(); repay(state.active); }
      else if (act === "undo") { closeModal(); undo(); }
      else if (act === "clear") { closeModal(); clearMine(); }
      else if (act === "repeat") { closeModal(); repeatLast(); }
      else if (act === "sound") {
        state.sound = !state.sound;
        save();
        openMenu();
      } else if (act === "full") { closeModal(); goFull(); }
      else if (act === "fit") {
        state.fit = state.fit === "cover" ? "contain" : "cover";
        save();
        closeModal();
        fitBoard();
        placePiles();
        toast(state.fit === "contain" ? "Trọn bàn: đủ nội dung, hai bên là viền bàn" : "Tràn viền: bàn phủ kín màn hình");
        openMenu();
      }
      else if (act === "voice") { closeModal(); openVoicePicker(); }
      else if (act === "style") {
        var order = ["south", "central", "natural"];
        var at = order.indexOf(state.voiceStyle || "south");
        state.voiceStyle = order[(at + 1) % order.length];
        save();
        closeModal();
        say(voicePreview(), true);
        openMenu();
      } else if (act === "rename") openRename();
      else if (act === "gift") { closeModal(); gift(state.active, 50); }
      else if (act === "giftall") {
        closeModal();
        state.players.forEach(function (p) { p.coins += 50; });
        toast("Mỗi người được thêm 50 xu");
        paintTable();
        save();
      } else if (act === "pass") {
        closeModal();
        if (state.mode !== "rotate" || state.phase !== "bet" || totalStakes()) {
          toast("Nhường cái khi chưa ai đặt");
          return;
        }
        state.banker = (state.banker + 1) % state.players.length;
        state.active = state.players.findIndex(function (p, i) { return !isBankerIndex(i); });
        paintTable();
        save();
      } else if (act === "speak") {
        state.speak = !state.speak;
        save();
        openMenu();
      } else if (act === "lang") { closeModal(); setLang(LANG === "vi" ? "en" : "vi"); }
      else if (act === "hist") openModal(historyHtml());
      else if (act === "rules") openModal(rulesHtml());
      else if (act === "new") confirmNew();
      else if (act === "wipe") { closeModal(); openWipe(); }
      else if (act === "home") {
        closeModal();
        if (ONLINE.host) onlineHostStop();
        save();
        show("home");
        paintHome();
        onlineProbe();
      }
    };
  }

  function openJoin() {
    if (state.players.length >= 6) { toast("Bàn đã đủ 6 người"); return; }
    openModal(
      '<button class="close" type="button" data-close>×</button><h3>Người mới tham gia</h3>' +
      "<p>Nhập tên để vào bàn. Bạn nhận " + state.startCoins + " xu như mọi người.</p>" +
      '<input class="rename" id="joinName" maxlength="14" placeholder="Tên của bạn" autocomplete="off">' +
      '<div class="setup-actions"><button type="button" class="btn-cream" data-close>Hủy</button>' +
      '<button type="button" class="btn-gold" id="joinGo">Tham gia</button></div>'
    );
    var input = $("joinName");
    input.focus();
    function go() {
      var name = input.value.trim().slice(0, 14);
      if (!name) { input.focus(); toast("Nhập tên để tham gia"); return; }
      var lower = name.toLowerCase();
      var dup = state.players.some(function (p) { return p.name.trim().toLowerCase() === lower; });
      if (dup) { toast("Tên này đã có, chọn tên khác"); input.focus(); input.select(); return; }
      var p = blankPlayer(state.players.length);
      p.name = name;
      p.coins = state.startCoins;
      state.players.push(p);
      state.active = state.players.length - 1;
      closeModal();
      paintTable();
      save();
      toast(name + " đã tham gia với " + state.startCoins + " xu");
    }
    $("joinGo").onclick = go;
    input.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } };
  }

  function openRename() {
    var p = activePlayer();
    openModal(
      '<button class="close" type="button" data-close>×</button><h3>Đổi tên</h3>' +
      '<input class="rename" id="renameInput" value="' + esc(p.name) + '" maxlength="14">' +
      '<div class="setup-actions"><button type="button" class="btn-gold" id="renameGo">Lưu</button></div>'
    );
    var input = $("renameInput");
    input.focus();
    input.select();
    $("renameGo").onclick = function () {
      p.name = input.value.trim() || p.name;
      closeModal();
      paintTable();
      save();
    };
  }

  function confirmNew() {
    openModal(
      '<button class="close" type="button" data-close>×</button><h3>Chơi lại từ đầu?</h3>' +
      "<p>Xu và các ván đã chơi sẽ về mức ban đầu.</p>" +
      '<div class="setup-actions"><button type="button" class="btn-cream" data-close>Không</button>' +
      '<button type="button" class="btn-gold" id="yesNew">Chơi lại</button></div>'
    );
    $("yesNew").onclick = function () {
      var keep = state.players.map(function (p, i) {
        return { id: p.id, name: p.name, color: p.color, seat: seatOf(p, i), guest: !!p.guest, online: !!p.online };
      });
      var sound = state.sound;
      var speak = state.speak;
      var mode = state.mode;
      var start = state.startCoins;
      state = fresh();
      state.players = keep.map(function (k, i) {
        var p = blankPlayer(i);
        p.id = k.id;
        p.name = k.name;
        p.color = k.color;
        p.seat = k.seat;
        p.coins = start;
        p.guest = !!k.guest;
        p.online = !!k.online;
        return p;
      });
      state.sound = sound;
      state.speak = speak;
      state.mode = mode;
      state.startCoins = start;
      state.active = mode === "rotate" ? 1 : 0;
      state.chip = start >= 200 ? 10 : 5;
      if (ONLINE.host && ROOM.on) state.voiceRoom = { code: LIVE_CODE };
      save();
      closeModal();
      show("table");
      fitBoard();
      beginRound(true);
    };
  }
  function openWipe() {
    openModal(
      '<button class="close" type="button" data-close aria-label="Đóng">×</button>' +
      "<h3>Xóa toàn bộ game?</h3>" +
      "<p>Toàn bộ người chơi, xu, lịch sử ván, phòng thoại và cài đặt trên máy này sẽ bị xóa. Không thể hoàn tác.</p>" +
      '<div class="wipe-actions"><button type="button" class="btn-cream" data-close>Hủy</button>' +
      '<button type="button" class="btn-danger" id="wipeGo">Xóa tất cả</button></div>'
    );
    $("wipeGo").onclick = wipeAll;
  }

  function wipeAll() {
    if (ONLINE.host) onlineHostStop();
    if (ONLINE.active || ONLINE.pending) onlineGuestQuit("");
    try { localStorage.removeItem(KEY); } catch (e) {}
    closeVoice();
    roomOff(true);
    VN.notes.forEach(function (n) { try { URL.revokeObjectURL(n.url); } catch (e) {} });
    VN.notes = [];
    VN.senderId = null;
    ROOM.code = "";
    ROOM.seen = {};
    hideVoiceToast();
    state = fresh();
    state._usedForce = false;
    state._payout = false;
    closeModal();
    show("home");
    paintHome();
    vnRenderRoom();
    toast("Đã xóa toàn bộ game");
  }

  function fitBoard() {
    var board = $("board");
    if (!board) return;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var ia = 1248 / 832;
    var contain = state.fit !== "cover";
    var w, h, x, y;
    if (contain) {
      h = vh;
      w = vh * ia;
      x = (vw - w) / 2;
      y = 0;
    } else if (vw / vh > ia) {
      w = vw;
      h = vw / ia;
      x = 0;
      y = (vh - h) / 2;
    } else {
      h = vh;
      w = vh * ia;
      y = 0;
      x = (vw - w) / 2;
    }
    board.style.left = x + "px";
    board.style.top = y + "px";
    board.style.width = w + "px";
    board.style.height = h + "px";
    var table = $("table");
    if (table) table.classList.toggle("widescreen", contain && w < vw - 2);
  }

  function onKey(e) {
    if (e.target && e.target.matches && e.target.matches("input")) {
      if (e.key === "Enter" && $("renameGo")) $("renameGo").click();
      return;
    }
    if (e.key === "Escape") {
      if (VN.open) { closeVoice(); return; }
      closeModal();
      return;
    }
    var tableOn = $("table").classList.contains("on");
    if (!tableOn) return;
    if (ONLINE.active && !ONLINE.host) {
      var gn = Number(e.key);
      if (gn >= 1 && gn <= 6) { e.preventDefault(); place(BOARD[gn - 1]); return; }
      if (e.key === "Backspace") { e.preventDefault(); toast("Chỉ bỏ đồng của mình"); return; }
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); toast("Chờ chủ game mở chén"); return; }
      return;
    }
    var n = Number(e.key);
    if (n >= 1 && n <= 6) { place(BOARD[n - 1]); return; }
    if (e.key === "Backspace") { e.preventDefault(); undo(); }
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); Snd.unlock(); shake(); }
  }

  function bootHomeFacesAndTicket() {
    paintHome();
  }

  function boot() {
    if (location.search.indexOf("grid=1") >= 0) document.body.classList.add("grid");
    buildHits();
    var saved = load();
    state = saved || fresh();
    if (saved) state._usedForce = false;
    ROOM.code = roomSavedCode();
    bindSetup();
    bindVoice();
    var langChip = $("langChip");
    if (langChip) langChip.onclick = function () { setLang(LANG === "vi" ? "en" : "vi"); };
    paintLangChip();
    document.documentElement.setAttribute("lang", LANG);
    var callBtn = $("callBtn");
    if (callBtn) {
      callBtn.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        try { callBtn.setPointerCapture(e.pointerId); } catch (err) {}
        clipStart();
      });
      callBtn.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    }
    window.addEventListener("pointerup", function () { if (CLIP.want || CLIP.rec || CLIP.starting) clipStop(false); });
    window.addEventListener("pointercancel", function () { if (CLIP.want || CLIP.rec || CLIP.starting) clipStop(true); });
    window.addEventListener("blur", function () { if (CLIP.rec) clipStop(true); });
    var onlineBtn = $("btnOnline");
    if (onlineBtn) onlineBtn.onclick = openOnlineJoin;
    var joinYes = $("joinYes");
    if (joinYes) joinYes.onclick = function () { joinRespond(true); };
    var joinNo = $("joinNo");
    if (joinNo) joinNo.onclick = function () { joinRespond(false); };
    $("btnNew").onclick = function () {
      Snd.unlock();
      maybeImmersive();
      onlineProbeClose();
      var savedNow = load();
      state = fresh();
      if (savedNow && savedNow.sound != null) state.sound = savedNow.sound;
      show("setup");
      paintSetup();
    };
    $("btnResume").onclick = function () {
      Snd.unlock();
      maybeImmersive();
      onlineProbeClose();
      state = load() || fresh();
      state._payout = false;
      state._showOld = null;
      if (state.phase === "reveal") state.bets = {};
      if (!layoutFits(state.layout)) state.layout = scatter();
      show("table");
      fitBoard();
      if (!state.dice || !state.dice.length || !state.layout || state.layout.length < 3) beginRound(true);
      else { paintTable(); save(); }
      onlineHostStart();
    };
    $("btnJoin").onclick = function () {
      Snd.unlock();
      maybeImmersive();
      onlineProbeClose();
      state = load() || fresh();
      state._payout = false;
      state._showOld = null;
      if (state.phase === "reveal") state.bets = {};
      if (!layoutFits(state.layout)) state.layout = scatter();
      show("table");
      fitBoard();
      if (!state.dice || !state.dice.length || !state.layout || state.layout.length < 3) beginRound(true);
      else { paintTable(); save(); }
      onlineHostStart();
      setTimeout(openJoin, 350);
    };
    $("table").addEventListener("click", onTableClick);
    window.addEventListener("resize", function () { fitBoard(); placePiles(); syncRotate(); });
    window.addEventListener("orientationchange", function () { setTimeout(syncRotate, 200); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden || !ROOM.on) return;
      if (ONLINE.active || ONLINE.pending) return;
      if (ROOM.host) {
        if (ROOM.peer && ROOM.peer.disconnected) { try { ROOM.peer.reconnect(); } catch (e) {} }
      } else if (!ROOM.conn || !ROOM.conn.open) {
        roomJoin();
      }
    });
    $("rotFull").onclick = function () { goFull(); };
    $("rotSkip").onclick = function () { rotSkipped = true; syncRotate(); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", function () { if (state) Snd.unlock(); }, { once: false });
    document.addEventListener("pointerdown", function () { if (RTC.on) rtcPlayAll(); }, true);
    if (window.speechSynthesis) speechSynthesis.onvoiceschanged = function () {};
    bootHomeFacesAndTicket();
    syncRotate();
    vnRenderRoom();
    onlineProbe();
    if (LANG === "en") setTimeout(langApplyNow, 80);
    window.BC = {
      state: function () { return state; },
      computePayout: computePayout,
      FACES: FACES,
      room: function () {
        return {
          on: ROOM.on, code: ROOM.code, status: ROOM.status, notes: VN.notes.length,
          host: ROOM.host, peers: ROOM.conns.length, conn: !!(ROOM.conn && ROOM.conn.open),
          playingId: VN.playingId,
          audio: ROOM.audio ? { paused: ROOM.audio.paused, t: ROOM.audio.currentTime, src: String(ROOM.audio.src).slice(0, 24) } : null
        };
      },
      roomPublish: roomPublish,
      roomOn: roomOn,
      roomOff: roomOff,
      call: function () {
        return {
          on: ROOM.call.on, ready: ROOM.call.ready, connected: ROOM.call.connected,
          calls: ROOM.call.calls.length, mixes: Object.keys(ROOM.call.mixes),
          guests: Object.keys(ROOM.call.guestSrc), local: !!ROOM.call.local,
          remote: !!ROOM.call.remoteSrc,
          mixConns: Object.keys(ROOM.call.mixes).reduce(function (o, id) {
            o[id] = Object.keys(ROOM.call.mixes[id].conns || {});
            return o;
          }, {})
        };
      },
      callStart: callStart,
      callStop: function () { callStop(false); },
      rtc: function () {
        var states = {};
        Object.keys(RTC.peers).forEach(function (id) { states[id] = RTC.peers[id].pc.connectionState; });
        return {
          on: RTC.on, connected: RTC.connected, local: !!RTC.local,
          peers: Object.keys(RTC.peers), ids: (RTC.ids || []).slice(), states: states
        };
      },
      online: function () {
        return {
          game: ONLINE.game, host: ONLINE.host, active: ONLINE.active, me: ONLINE.me,
          peers: Object.keys(ONLINE.peers), requests: ONLINE.requests.length,
          available: ONLINE.available, pending: ONLINE.pending,
          players: state && state.players ? state.players.length : 0
        };
      },
      onlineHostStart: onlineHostStart,
      onlineHostStop: function () { onlineHostStop(""); },
      onlineGuestQuit: function () { onlineGuestQuit(""); },
      rtcStats: async function () {
              var out = {};
              var ids = Object.keys(RTC.peers);
              for (var i = 0; i < ids.length; i++) {
                var id = ids[i];
                try {
                  var s = await RTC.peers[id].pc.getStats();
                  var o = { state: RTC.peers[id].pc.connectionState, ice: RTC.peers[id].pc.iceConnectionState, inbound: [], outbound: [] };
                  s.forEach(function (r) {
                    if (r.type === "inbound-rtp" && r.kind === "audio") o.inbound.push({ level: r.audioLevel, energy: r.totalAudioEnergy, bytes: r.bytesReceived, pkts: r.packetsReceived });
                    if (r.type === "outbound-rtp" && r.kind === "audio") o.outbound.push({ level: r.audioLevel, energy: r.totalAudioEnergy, bytes: r.bytesSent, pkts: r.packetsSent });
                  });
                  out[id] = o;
                } catch (e) { out[id] = String(e); }
              }
              return { connected: RTC.connected, pcs: out };
            },
      onlineProbe: onlineProbe,
      lang: function () { return LANG; },
      setLang: function (l) { setLang(l); },
      viLeft: function () {
        var out = [];
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        var n;
        while ((n = w.nextNode())) {
          var par = n.parentNode;
          if (!par || /^(script|style)$/i.test(par.nodeName)) continue;
          var txt = String(n.nodeValue || "").replace(/\s+/g, " ").trim();
          if (txt && /[\u00C0-\u1EF9]/.test(txt) && txt.length < 200) out.push(txt);
        }
        return out;
      },
      mq: function () {
        return {
          id: MQ.id, connected: MQ.connected, role: MQ.role, base: MQ_BASE,
          voiceRx: MQ.voiceRx || 0, actRx: MQ.actRx || 0, stateRx: MQ.stateRx || 0,
          lastVoice: MQ.lastVoice || null, host: ONLINE.host, active: ONLINE.active
        };
      },
      clip: function () {
        return {
          rx: CLIP.rx || 0, shown: CLIP.shown || 0, done: CLIP.done || 0,
          cur: !!CLIP.cur, queue: CLIP.queue.length, sending: CLIP.sending, rec: CLIP.rec,
          lastErr: CLIP.lastErr || null, lastSize: CLIP.lastSize || 0, lastMime: CLIP.lastMime || null
        };
      },
    };
  }

  boot();
})();
