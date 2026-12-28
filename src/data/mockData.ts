import type { Folder, Print, AppNotification } from '../types';



export const INITIAL_FOLDERS: Folder[] = [

{ id: 'f1', name: '国語', icon: '📖', color: '#FDECEA' },

{ id: 'f2', name: '数学', icon: '📐', color: '#EAF0FD' },

{ id: 'f3', name: '英語', icon: '🔤', color: '#EAF8EE' },

{ id: 'f4', name: '理科', icon: '🔬', color: '#FDF8EA' },

{ id: 'f5', name: '社会', icon: '🌍', color: '#F0EAFD' },

{ id: 'f6', name: 'その他', icon: '📁', color: '#F2F0EF' },

];



export const INITIAL_PRINTS: Print[] = [

{

id: 'p1',

folderId: 'f1',

title: '読書感想文の下書き',

subject: '国語',

imageUrls: ['#FFD1CC'],

dueDate: '2026-09-07',

dueTime: '09:00',

memo: '夏目漱石「こころ」について。第一段落は先生との出会いから始める。',

status: 'pending',

isFavorite: false,

tags: ['感想文', '読書'],

createdAt: '2026-09-01',

},

{

id: 'p2',

folderId: 'f2',

title: '二次関数 演習プリント',

subject: '数学',

imageUrls: ['#C8DCFF'],

dueDate: '2026-09-10',

dueTime: '10:00',

memo: 'p.45〜48の問題を全部解くこと。グラフも丁寧に書く。',

status: 'pending',

isFavorite: true,

tags: ['演習', '関数'],

createdAt: '2026-09-02',

},

{

id: 'p3',

folderId: 'f3',

title: '英作文テスト対策',

subject: '英語',

imageUrls: ['#C8FFD8'],

dueDate: '2026-09-08',

dueTime: '13:00',

memo: '',

status: 'pending',

isFavorite: false,

tags: ['テスト', '英作文'],

createdAt: '2026-09-03',

},

{

id: 'p4',

folderId: 'f4',

title: '化学実験レポート',

subject: '理科',

imageUrls: ['#FFF2C0'],

dueDate: '2026-09-06',

dueTime: '16:00',

memo: '中和反応の実験結果。pH変化のグラフを添付すること。',

status: 'pending',

isFavorite: false,

tags: ['実験', 'レポート'],

createdAt: '2026-09-04',

},

{

id: 'p5',

folderId: 'f1',

title: '漢字テスト練習シート',

subject: '国語',

imageUrls: ['#FFE0DC'],

dueDate: '2026-09-15',

memo: '',

status: 'pending',

isFavorite: false,

tags: ['漢字', 'テスト'],

createdAt: '2026-09-01',

},

{

id: 'p6',

folderId: 'f2',

title: '数列プリント',

subject: '数学',

imageUrls: ['#D0E8FF'],

memo: '等差数列・等比数列の公式まとめ。',

status: 'submitted',

isFavorite: true,

tags: ['数列'],

createdAt: '2026-08-28',

},

{

id: 'p7',

folderId: 'f5',

title: '地理テスト範囲',

subject: '社会',

imageUrls: ['#E8D4FF'],

dueDate: '2026-09-12',

memo: 'ヨーロッパの地形・気候・農業について。',

status: 'pending',

isFavorite: false,

tags: ['地理', 'テスト'],

createdAt: '2026-09-03',

},

{

id: 'p8',

folderId: 'f3',

title: 'Grammar Worksheet',

subject: '英語',

imageUrls: ['#C8FFF0'],

dueDate: '2026-08-30',

memo: '',

status: 'overdue',

isFavorite: false,

tags: ['Grammar'],

createdAt: '2026-08-25',

},

{

id: 'p9',

folderId: 'f4',

title: '生物分類ノート',

subject: '理科',

imageUrls: ['#FFFAD0'],

dueDate: '2026-09-18',

memo: '植物・動物・菌類の分類をまとめる。',

status: 'pending',

isFavorite: false,

tags: ['生物', '分類'],

createdAt: '2026-09-04',

},

{

id: 'p10',

folderId: 'f5',

title: '歴史年表プリント',

subject: '社会',

imageUrls: ['#EDD8FF'],

memo: '明治維新から第二次世界大戦まで。',

status: 'submitted',

isFavorite: false,

tags: ['歴史', '年表'],

createdAt: '2026-08-20',

},

];



export const INITIAL_NOTIFICATIONS: AppNotification[] = [

{

id: 'n1',

printId: 'p4',

printTitle: '化学実験レポート',

subject: '理科',

message: '提出期限は明日です（9月6日）。',

type: 'tomorrow',

isRead: false,

createdAt: '2026-09-05',

},

{

id: 'n2',

printId: 'p1',

printTitle: '読書感想文の下書き',

subject: '国語',

message: '提出期限まで2日です（9月7日）。',

type: '3days',

isRead: false,

createdAt: '2026-09-05',

},

{

id: 'n3',

printId: 'p3',

printTitle: '英作文テスト対策',

subject: '英語',

message: '提出期限まで3日です（9月8日）。',

type: '3days',

isRead: false,

createdAt: '2026-09-05',

},

{

id: 'n4',

printId: 'p8',

printTitle: 'Grammar Worksheet',

subject: '英語',

message: '提出期限が過ぎています（8月30日）。',

type: 'overdue',

isRead: true,

createdAt: '2026-09-01',

},

];