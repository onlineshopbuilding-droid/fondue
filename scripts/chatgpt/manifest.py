"""Which ChatGPT sheet holds which pictures, and which game asset each picture replaces.

SHEETS: sheet file name (without .png) -> names of its objects in reading order (as on the sheet:
rows top to bottom, left to right). The reference sheets in docs/grafik/vorlagen/ show the same order.
ASSETS: game asset name -> (object name, alignment, output file under public/assets/chatgpt/).
Alignment: 'bottom' keeps the feet where the built-in picture stands, 'center' centres it.
"""

WEAPONS = {
    'damage': ['wheel', 'forks', 'stomper', 'comet', 'bellows'],
    'slow': ['cheese', 'frost', 'cuckoo', 'snowdrift', 'cowbell'],
    'support': ['midas', 'beacon', 'helper', 'grip', 'mender'],
    'passive': ['sentry', 'bolter', 'bell', 'catapult', 'hive'],
    'gate': ['mortar', 'thorns', 'alphorn', 'cascade', 'log'],
}
TIERS = range(1, 8)
ROYAL_FROM = 4  # tiers 4..7 use the gold look when its sheet exists

SHEETS: dict[str, list[str]] = {}
for slot, ids in WEAPONS.items():
    SHEETS[f'weapons-{slot}'] = [f'w-{i}' for i in ids]
    SHEETS[f'weapons-{slot}-royal'] = [f'w-{i}-royal' for i in ids]
for piece in ('door', 'window', 'cauldron', 'mapTable'):
    SHEETS[f'lobby-{piece.lower()}'] = [f'{piece}{t}' for t in TIERS]
for piece in ('coopTable', 'endlessTable'):
    SHEETS[f'lobby-{piece.lower()}'] = [f'{piece}Broken'] + [f'{piece}{t}' for t in TIERS]
SHEETS.update({
    'lobby-props-a': ['l-king', 'knight', 'throne', 'throneGold', 'nameBanner'],
    'lobby-props-b': ['cogPlaque', 'armourStand', 'trophyShield', 'chandelier', 'cheeseStack'],
    'lobby-props-c': ['l-banner', 'goldenForks', 'goldPile', 'cheeseChest', 'runeStone'],
    'props-shots-a': ['wheel', 'comet', 'bomb', 'snowball', 'pinecone'],
    'props-shots-b': ['stone', 'shell', 'hornet', 'swingLog', 'iceBlock'],
    'props-ui-a': ['handOpen', 'crestToken', 'iconPause', 'iconLocked', 'iconCastle'],
    'props-ui-b': ['handClosed', 'king', 'kingTalk', 'hookChain', 'perchHook'],
    'props-eagle': ['banner', 'eagleHeadOpen', 'eagleHeadShut'],
    # Great Cauldron (battlefield & Keep Shop): modular back rim + cheese, front iron belly, stone plinth mound.
    'props-cauldron': ['potBack', 'potFront', 'potMound'],
    # Extra UI & wallet icons (optional sheet; cheese, coin, iconLocked, iconCastle already exist).
    'props-ui-icons': ['iconCrest', 'iconBook', 'iconCheck', 'iconReady', 'iconRotate'],
})

ASSETS: dict[str, tuple[str, str, str]] = {}
for slot, ids in WEAPONS.items():
    for i in ids:
        for t in TIERS:
            ASSETS[f'weapon:{i}:{t}'] = (f'w-{i}', 'center', f'weapons/{i}-{t}.webp')
for sheet, objs in SHEETS.items():
    if sheet.startswith('lobby-'):
        for o in objs:
            name = o[2:] if o.startswith('l-') else o
            ASSETS[f'lobby:{name}'] = (o, 'bottom', f'lobby/{name}.webp')
    elif sheet == 'props-cauldron':
        ASSETS['prop:potMound'] = ('potMound', 'bottom', 'props/potMound.webp')
        ASSETS['prop:potRearBack'] = ('potBack', 'bottom', 'props/potRearBack.webp')
        ASSETS['prop:potRearFront'] = ('potFront', 'bottom', 'props/potRearFront.webp')
        ASSETS['prop:cauldronBack'] = ('potBack', 'bottom', 'props/cauldronBack.webp')
        ASSETS['prop:cauldronFront'] = ('potFront', 'bottom', 'props/cauldronFront.webp')
    elif sheet == 'props-ui-icons':
        for o in ('iconCrest', 'iconBook'):
            ASSETS[f'prop:{o}'] = (o, 'center', f'props/{o}.webp')
    elif sheet.startswith('props-'):
        for o in objs:
            align = 'bottom' if o in ('king', 'kingTalk', 'perchHook') else 'center'
            ASSETS[f'prop:{o}'] = (o, align, f'props/{o}.webp')
# hanging things keep their top edge, not their feet
for name in ('lobby:chandelier', 'lobby:nameBanner', 'lobby:banner', 'prop:hookChain'):
    o, _, f = ASSETS[name]
    ASSETS[name] = (o, 'top', f)
