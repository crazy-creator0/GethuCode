/* ==========================================================
   GAME CONTENT
   Structure: WORLDS[] -> each has lessons[] + challenges[]
   Challenge shape:
     { id, title, kicker, story, task, type, grid, target,
       hints[], explain, xp, coins, boss? }
   ========================================================== */

const WORLDS = [

// ---------------------------------------------------------
{
  id:'w1', icon:'🧭', name:'Sheets Basics', tagline:'The Grid Awakens',
  lesson:{
    title:'Welcome to the Grid',
    prof:`Pull up a chair, recruit. A spreadsheet is just a giant grid of boxes called <b>cells</b>. Vertical stacks are <b>columns</b> (lettered A, B, C…), horizontal stacks are <b>rows</b> (numbered 1, 2, 3…). Where a column and row cross, you get a cell name like <b>B4</b> — think of it as a seat number in a theatre: column is the aisle, row is the seat.`,
    points:[
      'Google Sheets is a free, web-based spreadsheet at sheets.google.com — click Blank to start, and it autosaves to Drive as you type.',
      'The <b>Formula bar</b> above the grid shows exactly what\'s really inside the selected cell — including formulas hidden behind a displayed number.',
      'Click a cell, type, hit <b>Enter</b> to save and move down. Use the toolbar to bold, align or colour text — or right-click a cell for insert/delete options.'
    ],
    example:'Imagine a school office: Column A = Student Name, Column B = Marks. Row 2 is Aditya\'s row. Cell B2 is literally "Aditya\'s marks box."'
  },
  challenges:[
    { id:'w1c1', title:'Name the Seat', kicker:'Orientation', type:'mcq',
      story:'Your manager scribbles on a napkin: "Put the Q1 revenue in the box at column C, row 4." Which cell is that?',
      options:['C4','4C','CC4','C44'], answer:0,
      hints:['Column letter always comes first in a cell name.','Then the row number follows immediately, no space.','It reads like "C, row 4" → C4.'],
      explain:'Cell names are always COLUMN-letter then ROW-number, e.g. C4 — never the other way round.', xp:10, coins:5
    },
    { id:'w1c2', title:'Your First Entry', kicker:'Data entry', type:'value',
      story:'A new spreadsheet, a blank canvas. Every office record starts the same way: label it, then fill it in.',
      task:'Click cell A1 and type <b>Revenue</b>, press Enter. Then in B1 type <b>15000</b>.',
      grid:{ cols:6, rows:8, data:{} },
      target:{ cells:{A1:'Revenue', B1:15000} },
      hints:['Click the cell first so it\'s selected (blue outline).','Type the text, then press Enter — don\'t forget Enter, it\'s what saves the value.','A1 gets the word "Revenue", B1 gets the number 15000 (no currency symbol needed).'],
      explain:'Typing directly into a selected cell and pressing Enter commits the value and moves you one row down — the fastest way to enter data.', xp:10, coins:5
    },
    { id:'w1c3', title:'Make It Pop', kicker:'Formatting', type:'format',
      story:'Headers should shout, not whisper. Bold your header row so nobody scrolls past it by accident.',
      task:'Select cell A1 (already containing "Revenue") and click <b>Bold</b> in the toolbar.',
      grid:{ cols:6, rows:8, data:{A1:'Revenue'} },
      target:{ cell:'A1', format:{bold:true} },
      hints:['Select the cell first.','Look for the <b>B</b> button in the toolbar — that\'s bold.','One click toggles it on; the text should render heavier/darker.'],
      explain:'Bold, italics, alignment and colour all live in the toolbar and apply instantly to the selected cell(s) — same as Word or Docs.', xp:10, coins:5, boss:false
    },
    { id:'w1c3b', title:'Where\'s the Real Content?', kicker:'Formula bar', type:'mcq',
      story:'A cell shows 15000, but you suspect there\'s more to it than a typed number.',
      task:'Which part of Sheets shows you EXACTLY what\'s stored in the selected cell, formula or not?',
      options:['The status bar at the bottom','The Formula bar above the grid','The sheet tab name','The browser tab title'], answer:1,
      hints:['It sits directly above the column letters, below the toolbar.','It shows raw content — even a formula that displays as a plain number.','Click any cell and look right there — it updates instantly.'],
      explain:'The Formula bar always reveals a cell\'s true content, even when the grid only shows a calculated result.', xp:10, coins:5
    },
    { id:'w1c4', title:'Boss: Build a Mini Table', kicker:'Boss Battle', type:'value', boss:true,
      story:'Final drill for World 1: recreate a tiny attendance log from scratch, headers and all.',
      task:'Fill A1="Name", B1="Present", A2="Riya", B2="Yes" exactly as shown.',
      grid:{ cols:6, rows:8, data:{} },
      target:{ cells:{A1:'Name', B1:'Present', A2:'Riya', B2:'Yes'} },
      hints:['Work left to right, top to bottom — A1, B1, then A2, B2.','Text is typed exactly as written, capitalisation matters for this drill.','Press Enter after each cell, or Tab to move right instead of down.'],
      explain:'You just built the skeleton of every real spreadsheet: a header row describing the data, then data rows underneath.', xp:20, coins:15
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w2', icon:'➕', name:'Basic Formulas', tagline:'Where Numbers Learn to Talk',
  lesson:{
    title:'Formulas 101',
    prof:`Every formula starts with <b>=</b> — that equals sign tells Sheets "don\'t just show this, calculate it." A range like <b>A1:A5</b> means "everything from A1 down to A5." Think of it as a shopping cart of cells.`,
    points:[
      '<code>=SUM(A1:A5)</code> adds values — perfect for a total sales column.',
      '<code>=AVERAGE(B2:B6)</code> gets the mean — great for average test scores.',
      '<code>=MAX(C1:C10)</code> finds the highest value — say, peak website traffic.',
      '<code>=IF(D1>100,"High","Low")</code> makes a decision based on a condition — a budget flag that labels itself.'
    ],
    example:'A class teacher keeps marks in B2:B30. =AVERAGE(B2:B30) instantly tells her the class average — no calculator needed.'
  },
  challenges:[
    { id:'w2c1', title:'Total the Till', kicker:'SUM', type:'formula',
      story:'Chennai Snacks Corner logs daily sales in column A. The owner wants one number: the week\'s total.',
      task:'In B1, write a formula that sums A1:A5.',
      grid:{ cols:6, rows:8, data:{A1:1200,A2:950,A3:1600,A4:800,A5:1100} },
      target:{ cell:'B1', value:5650, mustUse:['SUM'] },
      hints:['The function that adds a range is SUM.','Syntax: =SUM(range).','Try =SUM(A1:A5) in B1.'],
      explain:'=SUM(A1:A5) adds every value in that range. If you insert a new row inside the range, Sheets stretches the range automatically.', xp:15, coins:8
    },
    { id:'w2c2', title:'Class Average', kicker:'AVERAGE', type:'formula',
      story:'A teacher wants the average of 5 quiz scores without breaking out a calculator.',
      task:'In B1, calculate the average of A1:A5.',
      grid:{ cols:6, rows:8, data:{A1:78,A2:85,A3:91,A4:66,A5:74} },
      target:{ cell:'B1', value:78.8, mustUse:['AVERAGE'] },
      hints:['AVERAGE = the "mean" function.','Same shape as SUM: =AVERAGE(range).','Try =AVERAGE(A1:A5).'],
      explain:'=AVERAGE(A1:A5) adds the range then divides by the count of numbers — exactly what SUM/COUNT would do manually.', xp:15, coins:8
    },
    { id:'w2c3', title:'Peak Traffic', kicker:'MAX', type:'formula',
      story:'Your website logs hourly visitors. Marketing wants to know: what was our best hour?',
      task:'In B1, find the highest value in A1:A6.',
      grid:{ cols:6, rows:8, data:{A1:340,A2:512,A3:288,A4:701,A5:405,A6:299} },
      target:{ cell:'B1', value:701, mustUse:['MAX'] },
      hints:['MAX finds the single largest number in a range.','Syntax: =MAX(range).','Try =MAX(A1:A6).'],
      explain:'=MAX(A1:A6) scans the range and returns the biggest number found. MIN works identically for the smallest.', xp:15, coins:8
    },
    { id:'w2c4', title:'Budget Flag', kicker:'IF', type:'formula',
      story:'Finance wants any spend over ₹100 auto-labelled "High", otherwise "Low" — no manual tagging.',
      task:'In B1, write a formula: if A1 is greater than 100, show "High", else "Low".',
      grid:{ cols:6, rows:8, data:{A1:145} },
      target:{ cell:'B1', value:'High', mustUse:['IF'] },
      hints:['IF needs 3 parts: the test, what to show if TRUE, what to show if FALSE.','Text results need quotes: "High" and "Low".','Try =IF(A1>100,"High","Low").'],
      explain:'=IF(A1>100,"High","Low") tests a condition and picks one of two outcomes — the backbone of decision-making in Sheets.', xp:18, coins:10
    },
    { id:'w2c4b', title:'Every Formula Starts With…', kicker:'Formula basics', type:'mcq',
      story:'A teammate typed SUM(A1:A5) directly into a cell and it just showed as plain text instead of calculating.',
      task:'What did they forget?',
      options:['A closing parenthesis','The leading = sign','A comma between arguments','Quotes around the range'], answer:1,
      hints:['Sheets needs to be told "calculate this," not "just display this text."','That one character sits right before every formula, no exceptions.','Try typing =SUM(A1:A5) instead — that leading symbol is the fix.'],
      explain:'Every formula must start with = — without it, Sheets treats the entry as plain text, however formula-shaped it looks.', xp:10, coins:5
    },
    { id:'w2c5', title:'Boss: Chain the Logic', kicker:'Boss Battle', type:'formula', boss:true,
      story:'Combine what you\'ve learned: total a range, then flag it in one shot.',
      task:'In B1, write a formula that shows "High" if the sum of A1:A5 is greater than 4000, else "Low".',
      grid:{ cols:6, rows:8, data:{A1:1200,A2:950,A3:1600,A4:800,A5:1100} },
      target:{ cell:'B1', value:'High', mustUse:['IF','SUM'] },
      hints:['Nest one function inside another — SUM goes where a number would normally go.','IF still needs 3 parts: test, true-result, false-result.','Try =IF(SUM(A1:A5)>4000,"High","Low").'],
      explain:'=IF(SUM(A1:A5)>4000,"High","Low") nests SUM inside IF\'s condition — functions can feed straight into each other, no helper cell required.', xp:22, coins:14
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w2b', icon:'🖱', name:'Sheets Toolbox', tagline:'Sort, Filter, Chart & Share',
  lesson:{
    title:'Beyond the Formula Bar',
    prof:`Not every spreadsheet skill is a formula. Sorting, filtering, charting and sharing all live in the toolbar and menus — point-and-click moves that reshape or present your data without typing a single <b>=</b>.`,
    points:[
      '<b>Data &gt; Sort range</b> reorders rows by a chosen column, keeping each row intact.',
      '<b>Filter</b> hides rows that don\'t match a rule, without deleting anything — press <b>Ctrl+Shift+L</b> to toggle it on/off. That is the Excel shortcut; in Google Sheets you first turn on <b>Help &gt; Keyboard shortcuts &gt; Enable compatible spreadsheet shortcuts</b>.',
      '<b>Insert &gt; Chart</b> turns a range into a visual — pick the chart type that fits the comparison you\'re making.',
      '<b>Share</b> controls who can Edit, Comment, or only View a sheet.'
    ],
    example:'A support team filters a 500-row ticket log down to just "Open" tickets, sorts it by priority, then shares it as Commenter-only with a stakeholder who shouldn\'t be able to edit the data.'
  },
  challenges:[
    { id:'w2b1', title:'Sort the Leaderboard', kicker:'Data > Sort range', type:'action',
      story:'A gaming leaderboard is a mess. Sort it so the highest scorer sits on top.',
      task:'Select A1:B5, then use the <b>Sort ↓ (Z→A on column B)</b> toolbar button to sort by Score descending.',
      grid:{ cols:6, rows:8, data:{A1:'Player',B1:'Score',A2:'Kabir',B2:820,A3:'Zoya',B3:960,A4:'Arjun',B4:710,A5:'Meera',B5:890} },
      target:{ action:'sort', range:'A2:B5', col:'B', dir:'desc' },
      hints:['Highlight the whole table first, header included.','The Sort button lives in the toolbar — pick the column and direction.','Descending means biggest number first.'],
      explain:'Data > Sort range reorders rows based on a chosen column, keeping each row\'s other cells glued together — Zoya\'s 960 stays paired with her name.', xp:18, coins:10
    },
    { id:'w2b2', title:'Filter the Noise', kicker:'Filter view', type:'action',
      story:'A support log has tickets from every team. Support wants to see only "Open" tickets.',
      task:'Turn on the <b>Filter</b> toggle, then filter column B to show only rows where the value is "Open".',
      grid:{ cols:6, rows:8, data:{A1:'Ticket',B1:'Status',A2:'#101',B2:'Open',A3:'#102',B3:'Closed',A4:'#103',B4:'Open',A5:'#104',B5:'Closed'} },
      target:{ action:'filter', col:'B', value:'Open' },
      hints:['Look for the funnel icon in the toolbar — that\'s Filter. Or just press Ctrl+Shift+L.','After turning it on, click the filter icon on the header cell of column B.','Choose to keep only "Open" and hide everything else.'],
      explain:'Filtering hides rows that don\'t match your rule without deleting data — turn it off any time to see everything again. Ctrl+Shift+L is the Excel shortcut for turning a filter on and off.', xp:18, coins:10
    },
    { id:'w2b3', title:'Pick the Right Chart', kicker:'Insert > Chart', type:'mcq',
      story:'You have monthly sales for 4 regions and want to compare them visually at a glance.',
      task:'Which chart type best compares categories side-by-side?',
      options:['Bar chart','Pie chart showing only one month','A single number','No chart, just bold the text'], answer:0,
      hints:['You need to compare several categories against each other.','Pie charts are best for parts-of-a-whole, not side-by-side comparison.','Bar/column charts line categories up next to each other.'],
      explain:'Select your data, then Insert > Chart. Sheets often guesses the right type, but bar/column charts are the classic choice for comparing categories.', xp:12, coins:6
    },
    { id:'w2b4', title:'Boss: Who Gets Editor Access?', kicker:'Sharing & permissions', type:'mcq', boss:true,
      story:'You\'re sharing a budget sheet. Your manager needs to update numbers, an auditor just needs to leave comments, and the intern only needs to view it.',
      task:'What permission should the auditor get?',
      options:['Viewer','Commenter','Editor','Owner'], answer:1,
      hints:['The auditor needs to interact — but not change numbers.','Viewer can only look, no interaction at all.','Commenter can leave notes/questions without editing the actual data.'],
      explain:'Share (top-right) lets you set Viewer / Commenter / Editor per person — matching access to what each collaborator actually needs to do.', xp:20, coins:12
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w3', icon:'🔗', name:'Cell References', tagline:'Anchors & Freedom',
  lesson:{
    title:'Relative, Absolute, Mixed',
    prof:`When you copy a formula, Sheets normally slides the references along with it — that\'s <b>relative</b>. Sometimes you want one cell to stay glued in place no matter where you copy to — that\'s <b>absolute</b>, written with dollar signs like <b>$A$1</b>. A <b>mixed</b> reference locks only the row or only the column, like <b>A$1</b> or <b>$A1</b>.`,
    points:[
      'Relative (A1): changes when copied to another cell — the default behaviour.',
      'Absolute ($A$1): fixed reference that never changes when copied — perfect for a single tax rate or exchange rate used everywhere.',
      'Mixed (A$1 or $A1): partially fixed — locks the row OR the column, not both.'
    ],
    example:'A shop has one GST rate in cell $B$1 = 18%. Every product\'s price formula multiplies by $B$1 — copy it down 200 rows and it still points at the same rate cell.'
  },
  challenges:[
    { id:'w3c1', title:'Drag It Down', kicker:'Relative reference', type:'formula',
      story:'Each row has quantity × price. Write one formula and it should adapt as you think about copying it down.',
      task:'In C1, multiply A1 by B1 using a normal (relative) formula.',
      grid:{ cols:6, rows:8, data:{A1:4,B1:250} },
      target:{ cell:'C1', value:1000, mustUse:[] },
      hints:['A plain reference like A1 is relative by default.','Multiplication uses the * symbol.','Try =A1*B1.'],
      explain:'=A1*B1 uses relative references — if copied to C2 it automatically becomes =A2*B2, adapting to the new row.', xp:15, coins:8
    },
    { id:'w3c2', title:'The Fixed GST Rate', kicker:'Absolute reference', type:'formula',
      story:'One GST rate cell (B1) applies to every product. You need a formula that would NOT shift if copied down to other rows.',
      task:'In C1, multiply A1 by the GST rate in B1, but lock B1 as an absolute reference.',
      grid:{ cols:6, rows:8, data:{A1:500, B1:0.18} },
      target:{ cell:'C1', value:90, mustUse:['$B$1'] },
      hints:['Absolute references use dollar signs before both the column letter and row number.','It should look like $B$1, not B1.','Try =A1*$B$1.'],
      explain:'=A1*$B$1 fixes B1 with dollar signs — copy this formula anywhere and it always reads the same GST-rate cell, only A1 shifts.', xp:20, coins:10
    },
    { id:'w3c3', title:'Mixed Signals', kicker:'Mixed reference', type:'formula',
      story:'You want column A to always be used, but the row should still be free to shift when copied sideways or down — a "lock only the column" job.',
      task:'In C1, write a formula that adds 10 to A1, locking only the column letter of A1 (not the row).',
      grid:{ cols:6, rows:8, data:{A1:5} },
      target:{ cell:'C1', value:15, mustUse:['$A1'] },
      hints:['Mixed references only put a $ in front of ONE part.','To lock the column but not the row: $A1.','Try =$A1+10.'],
      explain:'$A1 locks column A but leaves the row number free to change — the opposite, A$1, would lock the row and free the column.', xp:20, coins:10
    },
    { id:'w3c3b', title:'Copy It Sideways', kicker:'Relative vs absolute', type:'mcq',
      story:'You copy the formula =A1*$B$1 from C1 across to D1 (one column to the right, same row).',
      task:'What happens to the two references?',
      options:['Both shift to B1*$C$1','A1 shifts to B1, $B$1 stays $B$1','Both stay exactly the same','Sheets throws a #REF! error'], answer:1,
      hints:['The $ signs are the key — they lock whatever comes right after them.','A1 has no $, so it\'s free to slide with the copy, same as any relative reference.','$B$1 is fully locked — both the column AND the row — so it can\'t move at all.'],
      explain:'A relative reference (A1) shifts with the copy; a fully absolute one ($B$1) never moves, no matter which direction you copy it.', xp:12, coins:6
    },
    { id:'w3c4', title:'Boss: Spot the Reference', kicker:'Boss Battle', type:'mcq', boss:true,
      story:'A colleague shows you a formula from a cell they copied three times: =B$2*C2. What kind of reference is B$2?',
      options:['Relative','Absolute','Mixed (row locked, column free)','Not a valid reference'], answer:2,
      hints:['Check where the dollar sign sits.','A single $ before the row number only locks the row.','The column letter B has no $, so it can still shift.'],
      explain:'B$2 locks the row (2) but lets the column shift as you copy sideways — a classic mixed reference used in tables you copy both across and down.', xp:20, coins:12
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w4', icon:'⚠', name:'Errors', tagline:'Bugs Have Feelings Too',
  lesson:{
    title:'Reading the Red Text',
    prof:`Errors aren\'t punishments — they\'re Sheets telling you exactly what went wrong, if you know how to read them. Learn the four common ones and you\'ll fix 90% of spreadsheet panics in seconds.`,
    points:[
      '<b>#DIV/0!</b> — you divided by zero. Check the denominator cell.',
      '<b>#REF!</b> — a cell your formula depended on was deleted or moved. Fix the reference.',
      '<b>#VALUE!</b> — wrong type of data, like adding text to a number. Check your inputs.',
      '<b>#NAME?</b> — a misspelled function or unrecognised name, like =SUME() instead of =SUM(). Double-check spelling.'
    ],
    example:'A student divides total marks by number of subjects, but the subjects cell is accidentally blank (=0). Boom: #DIV/0!. The fix isn\'t magic — just check the denominator.'
  },
  challenges:[
    { id:'w4c1', title:'The Empty Denominator', kicker:'#DIV/0!', type:'formula',
      story:'A formula divides total sales by number of transactions — but someone deleted the transaction count, leaving it blank (which acts like 0).',
      task:'B1 currently errors with #DIV/0! because C1 is 0. Fix it by changing C1 to the correct transaction count: 5.',
      grid:{ cols:6, rows:8, data:{A1:1000, C1:0, B1:'=A1/C1'} },
      target:{ cell:'C1', value:5 },
      hints:['The error is #DIV/0! — that means something is being divided by zero.','Look at the denominator cell (C1) — it\'s currently 0.','Change C1 to 5 and the error clears itself, no formula edit needed.'],
      explain:'#DIV/0! always means a denominator evaluated to zero (or blank). Fixing the source data — not the formula — often solves it instantly.', xp:15, coins:8
    },
    { id:'w4c2', title:'The Vanishing Cell', kicker:'#REF!', type:'formula',
      story:'A formula pointed at D1, but D1 got deleted, leaving a broken #REF! error in B1. Point the formula at the cell that actually holds the number now: A1.',
      task:'B1 shows #REF! (simulated). Rewrite B1 to correctly reference A1 instead.',
      grid:{ cols:6, rows:8, data:{A1:250, B1:'=#REF!+10'} },
      target:{ cell:'B1', value:260, mustUse:['A1'] },
      hints:['#REF! means the formula points at a cell that no longer exists.','Re-point the formula at a cell that DOES exist — A1 holds the real value.','Try =A1+10.'],
      explain:'#REF! shows up when a referenced cell, row, or column was deleted. The fix is to update the formula to point at a valid cell.', xp:15, coins:8
    },
    { id:'w4c3', title:'Text Meets Number', kicker:'#VALUE!', type:'formula',
      story:'A1 accidentally contains the text "twelve" instead of the number 12, breaking a formula that adds A1+B1. Fix the data type in A1.',
      task:'Change A1 from the text "twelve" to the number 12.',
      grid:{ cols:6, rows:8, data:{A1:'twelve', B1:8, C1:'=A1+B1'} },
      target:{ cell:'A1', value:12 },
      hints:['#VALUE! usually means a formula expected a number but got text.','Find the cell holding text where a number belongs — that\'s A1.','Replace "twelve" with the digit 12.'],
      explain:'#VALUE! flags a type mismatch — Sheets can\'t do math on the word "twelve". Typing the numeral instead fixes it immediately.', xp:15, coins:8
    },
    { id:'w4c4', title:'Spell It Right', kicker:'#NAME?', type:'formula',
      story:'Someone typed =SUME(A1:A3) instead of the real function name, and Sheets has no idea what "SUME" means.',
      task:'In B1, write the correctly spelled SUM formula for A1:A3.',
      grid:{ cols:6, rows:8, data:{A1:10,A2:20,A3:30} },
      target:{ cell:'B1', value:60, mustUse:['SUM'] },
      hints:['#NAME? means Sheets doesn\'t recognise a function name — usually a typo.','The real function is spelled S-U-M, nothing extra.','Try =SUM(A1:A3).'],
      explain:'#NAME? is almost always a spelling mistake in a function name (or a missing quote around text). Sheets is picky about exact spelling.', xp:15, coins:8
    },
    { id:'w4c4b', title:'#N/A Detective', kicker:'Lookup errors', type:'mcq',
      story:'A VLOOKUP formula returns #N/A instead of the customer\'s name you expected.',
      task:'What does #N/A almost always mean here?',
      options:['The formula has a typo in its function name','The search value wasn\'t found in the lookup range','A cell is dividing by zero','The range reference no longer exists'], answer:1,
      hints:['#N/A is short for "not available" — think missing, not broken.','It\'s the classic lookup-function error: VLOOKUP, MATCH, XLOOKUP all raise it the same way.','Double-check the exact value you\'re searching for actually exists in the range — spelling and spacing count.'],
      explain:'#N/A means the lookup ran fine but genuinely couldn\'t find a match — different from #NAME? (typo) or #REF! (broken reference).', xp:12, coins:6
    },
    { id:'w4c5', title:'Boss: Match the Error', kicker:'Boss Battle', type:'mcq', boss:true,
      story:'Quick-fire round: a formula returns #VALUE! after someone pasted "N/A" into a numeric column. What\'s the real cause?',
      options:['Dividing by zero','A deleted cell reference','Text sitting where a number is expected','A misspelled function name'], answer:2,
      hints:['#VALUE! is about the TYPE of data, not a missing reference or division.','"N/A" is text, not a number.','That mismatch is exactly what #VALUE! flags.'],
      explain:'#VALUE! specifically flags type mismatches — text where a formula expected a number (or vice versa).', xp:20, coins:12
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w5', icon:'🧰', name:'Productivity Functions', tagline:'Sheets, Formatting & Multiple Tabs',
  lesson:{
    title:'The Daily-Driver Toolkit',
    prof:`Some functions you\'ll use every single day. Add multiple sheet tabs to keep different data separate (Students / Attendance / Fees), and reference across them with <code>SheetName!A1</code>. Conditional formatting paints cells automatically based on rules you set once.`,
    points:[
      '<code>=COUNT(A1:A10)</code> counts non-empty numeric cells — great for "how many entries so far?"',
      '<code>=CONCAT(A1,B1)</code> joins text from multiple cells — merge first + last name.',
      '<code>=TEXT(TODAY(),"dd-mmm-yyyy")</code> formats today\'s date nicely, e.g. "04-Aug-2025".',
      '<code>=UNIQUE(A1:A100)</code> strips duplicates — instantly cleans a messy list.',
      'Click the <b>+</b> at the bottom to add a sheet; reference another tab\'s cell with <code>\'Sheet2\'!A1</code>.',
      'Format > Conditional formatting paints cells automatically — e.g. colour any value over 100 green.'
    ],
    example:'An HR sheet has "Sheet1" for employees and "Sheet2" for salaries. =\'Sheet2\'!B2 pulls a salary straight into the main employee list.'
  },
  challenges:[
    { id:'w5c1', title:'How Many Entries?', kicker:'COUNT', type:'formula',
      story:'A signup form dumped scores into column A, with some rows still blank. HR wants to know how many actually filled it in.',
      task:'In B1, count the non-empty numeric cells in A1:A6.',
      grid:{ cols:6, rows:8, data:{A1:70,A2:85,A4:60,A6:91} },
      target:{ cell:'B1', value:4, mustUse:['COUNT'] },
      hints:['COUNT only counts cells holding numbers.','Blank cells are simply skipped.','Try =COUNT(A1:A6).'],
      explain:'=COUNT(A1:A6) tallies numeric entries only, ignoring blanks and text — handy for "how many records so far?"', xp:15, coins:8
    },
    { id:'w5c2', title:'Join the Names', kicker:'CONCAT', type:'formula',
      story:'First names live in A1, last names in B1. Marketing wants a single "Full Name" column.',
      task:'In C1, combine A1 and B1 into one value.',
      grid:{ cols:6, rows:8, data:{A1:'Ananya', B1:'Rao'} },
      target:{ cell:'C1', value:'AnanyaRao', mustUse:['CONCAT'] },
      hints:['CONCAT joins text from multiple cells together.','Syntax: =CONCAT(cell1,cell2).','Try =CONCAT(A1,B1).'],
      explain:'=CONCAT(A1,B1) glues text together with no separator. (In World 9 you\'ll meet TEXTJOIN, which can add a space or comma between values.)', xp:15, coins:8
    },
    { id:'w5c3', title:'Stamp Today\'s Date', kicker:'TEXT + TODAY', type:'formula',
      story:'A report footer should always show today\'s date, formatted neatly as dd-mmm-yyyy, and update automatically every day.',
      task:'In A1, format today\'s date as dd-mmm-yyyy using TEXT and TODAY together.',
      grid:{ cols:6, rows:8, data:{} },
      target:{ cell:'A1', mustUse:['TEXT','TODAY'], patternType:'date-ddmmmyyyy' },
      hints:['You need two functions working together: TODAY() gets the date, TEXT() formats it.','The format code for this style is "dd-mmm-yyyy".','Try =TEXT(TODAY(),"dd-mmm-yyyy").'],
      explain:'TODAY() returns the live date, and TEXT() reshapes how it displays — this pair auto-updates every day the sheet is opened.', xp:18, coins:10
    },
    { id:'w5c4', title:'Clean the Duplicates', kicker:'UNIQUE', type:'formula',
      story:'A customer list has accidental repeats from double form-submissions. Marketing wants a clean, duplicate-free list.',
      task:'In C1, produce the list of unique values from A1:A6 (result should start in C1).',
      grid:{ cols:6, rows:8, data:{A1:'Delhi',A2:'Pune',A3:'Delhi',A4:'Mumbai',A5:'Pune',A6:'Chennai'} },
      target:{ cell:'C1', spillRows:[['Delhi'],['Pune'],['Mumbai'],['Chennai']], mustUse:['UNIQUE'] },
      hints:['UNIQUE strips out repeated values, keeping the first occurrence.','Syntax: =UNIQUE(range).','Try =UNIQUE(A1:A6).'],
      explain:'=UNIQUE(A1:A6) spills a clean list of distinct values downward from C1 — no manual dedup needed.', xp:18, coins:10
    },
    { id:'w5c5', title:'Reach Across Sheets', kicker:'Multiple sheets', type:'formula',
      story:'Salaries live on a second tab called "Payroll". Your main sheet needs to display one employee\'s salary from there.',
      task:'In A1, reference cell B2 on the sheet named Payroll.',
      grid:{ cols:6, rows:8, data:{}, otherSheet:{name:'Payroll', data:{B2:52000}} },
      target:{ cell:'A1', value:52000, mustUse:["Payroll!B2"] },
      hints:['Cross-sheet references use the pattern SheetName!Cell.','If the sheet name has spaces you\'d wrap it in quotes, but "Payroll" is one word so it\'s simple.','Try =Payroll!B2.'],
      explain:'SheetName!Cell (or \'Sheet Name\'!Cell if the name has spaces) pulls a value straight from another tab — perfect for splitting data across Students / Attendance / Fees tabs.', xp:20, coins:12
    },
    { id:'w5c6', title:'Boss: Paint It Green', kicker:'Conditional formatting', type:'action', boss:true,
      story:'A sales tracker should visually flag any month over ₹1,00,000 in green, so managers spot winners at a glance — no manual colouring.',
      task:'Select A1:A5, open Conditional formatting, and set a rule: value > 100000 → green fill.',
      grid:{ cols:6, rows:8, data:{A1:120000,A2:85000,A3:99000,A4:150000,A5:60000} },
      target:{ action:'condformat', range:'A1:A5', op:'>', value:100000, color:'green' },
      hints:['Format menu > Conditional formatting opens the rule builder.','The rule needs: condition "greater than", value 100000, and a green fill colour.','Once applied, A1 and A4 should turn green automatically.'],
      explain:'Conditional formatting rules re-evaluate live — if a value later drops below the threshold, the colour disappears automatically. No manual re-painting ever again.', xp:22, coins:14
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w6', icon:'🛡', name:'Data Tools', tagline:'Validation, Protection & Pivots',
  lesson:{
    title:'Keeping Data Clean & Safe',
    prof:`A spreadsheet used by many people needs guardrails: dropdown lists so people can\'t typo "Marketing" as "Marketting", locked ranges so nobody overwrites a formula by accident, and pivot tables to summarise thousands of rows into one tidy view.`,
    points:[
      'Data > Data validation builds dropdown lists or restricts entries (e.g. only numbers 1–100).',
      'Edit > Find and replace hunts down and swaps text, even inside formulas.',
      'Right-click a cell > Comment to leave feedback; tag a teammate with @email to notify them.',
      'Data > Protect sheets and ranges stops others from editing key formulas or headers.',
      'Insert > Pivot table drags fields into Rows/Columns/Values to instantly summarise data.',
      'Handy shortcuts: Ctrl+/ (list shortcuts), Ctrl+Shift+V (paste values only), Ctrl+Arrow (jump across data), Ctrl+Space (select column), Shift+Space (select row).'
    ],
    example:'A shared "Vendor Requests" sheet uses a dropdown (Data validation) for Department, so nobody accidentally types "Sales " with a trailing space that breaks a lookup later.'
  },
  challenges:[
    { id:'w6c1', title:'Dropdown Discipline', kicker:'Data validation — list', type:'action',
      story:'A requisition form keeps getting inconsistent department names typed by hand. Force a clean dropdown instead.',
      task:'Select B1:B4 and add a Data validation rule with a dropdown list: Sales, Marketing, Finance, HR.',
      grid:{ cols:6, rows:8, data:{A1:'Request 1',A2:'Request 2',A3:'Request 3',A4:'Request 4'} },
      target:{ action:'validation-list', range:'B1:B4', options:['Sales','Marketing','Finance','HR'] },
      hints:['Data menu > Data validation opens the rule panel.','Choose "List of items" and type the four department names, comma-separated.','Once applied, clicking any cell in B1:B4 should show a dropdown arrow.'],
      explain:'A dropdown list guarantees every entry matches one of your approved values — no typos, no stray spaces, no broken lookups later.', xp:18, coins:10
    },
    { id:'w6c2', title:'Keep It In Range', kicker:'Data validation — number range', type:'action',
      story:'A quiz score column should never accept anything outside 0–100 — not even by accident.',
      task:'Select A1:A5 and set a Data validation rule restricting entries to numbers between 0 and 100.',
      grid:{ cols:6, rows:8, data:{} },
      target:{ action:'validation-range', range:'A1:A5', min:0, max:100 },
      hints:['Data validation isn\'t only for dropdowns — it can restrict number ranges too.','Choose "Number between" and set the min and max.','0 and 100 are your boundaries here.'],
      explain:'Restricting the number range rejects invalid entries at the source — much safer than catching bad data after the fact.', xp:18, coins:10
    },
    { id:'w6c3', title:'Find & Fix', kicker:'Find and replace', type:'action',
      story:'A report labels quarters as "Q1" everywhere, but the client wants the friendlier "Quarter 1" instead.',
      task:'Use Find and replace to change every "Q1" to "Quarter 1" in the sheet.',
      grid:{ cols:6, rows:8, data:{A1:'Q1',A2:'Q1 Sales',A3:'Q2',B1:'Q1 Target'} },
      target:{ action:'findreplace', find:'Q1', replace:'Quarter 1' },
      hints:['Edit menu > Find and replace opens the tool (or Ctrl+H).','Type "Q1" in Find and "Quarter 1" in Replace.','Click Replace all to catch every occurrence at once.'],
      explain:'Find and replace can even search inside formulas, which is a lifesaver when a column gets renamed and dozens of formulas need updating.', xp:15, coins:8
    },
    { id:'w6c4', title:'Leave a Note', kicker:'Comments', type:'action',
      story:'You spot a suspicious number but aren\'t sure if it\'s a typo. Flag it for a teammate without changing the data.',
      task:'Right-click cell A1 and add a Comment: "Please verify this figure."',
      grid:{ cols:6, rows:8, data:{A1:88888} },
      target:{ action:'comment', cell:'A1' },
      hints:['Right-click the cell to open the context menu.','Choose "Comment" (not the data itself).','Type your note and post it — a small marker appears on the cell.'],
      explain:'Comments (and @mentions) create a conversation thread attached to a cell — resolved once the question is answered, without ever touching the underlying value.', xp:12, coins:6
    },
    { id:'w6c5', title:'Lock the Headers', kicker:'Protect ranges', type:'action',
      story:'Twelve people edit this sheet. Someone always manages to overwrite the header row by mistake.',
      task:'Select A1:C1 and Protect this range so it can\'t be edited.',
      grid:{ cols:6, rows:8, data:{A1:'Name',B1:'Score',C1:'Grade'} },
      target:{ action:'protect', range:'A1:C1' },
      hints:['Data menu > Protect sheets and ranges.','Choose "Range" and select A1:C1.','A small lock icon should now appear on the protected cells.'],
      explain:'Protected ranges are the spreadsheet equivalent of "please don\'t touch" tape — essential for shared team workbooks with critical headers or formulas.', xp:18, coins:10
    },
    { id:'w6c5b', title:'Guard the Data’s Shape', kicker:'Validation vs formatting', type:'mcq',
      story:'You want to stop teammates from typing a negative number into a "Quantity" column, not just make negative numbers look red.',
      task:'Which tool actually blocks the bad entry, rather than just styling it?',
      options:['Conditional formatting','Data validation','Bold text','Freeze rows'], answer:1,
      hints:['One of these only changes appearance after the fact — the number still gets saved.','The other one can reject the entry at the moment of typing.','Data > Data validation is the one with real "stop the entry" power.'],
      explain:'Conditional formatting only changes how a cell looks; Data validation can actually reject entries that break a rule, right as they\'re typed.', xp:12, coins:6
    },
    { id:'w6c6', title:'Boss: Summarise with a Pivot', kicker:'Pivot tables', type:'action', boss:true,
      story:'Raw sales rows by region are useless at a glance. Managers want one summary: total sales per region.',
      task:'Build a Pivot table grouping by Region (col A) and summing Sales (col B).',
      grid:{ cols:6, rows:10, data:{A1:'Region',B1:'Sales',A2:'North',B2:400,A3:'South',B3:250,A4:'North',B4:600,A5:'South',B5:300,A6:'East',B6:500} },
      target:{ action:'pivot', groupCol:'A', valueCol:'B', agg:'sum' },
      hints:['Insert > Pivot table starts the wizard.','Drag the Region field into Rows, Sales into Values.','Set the Values aggregation to SUM (it\'s the default for numbers).'],
      explain:'A pivot table regroups raw rows into instant summaries — North: 1000, South: 550, East: 500 — without a single manual formula.', xp:25, coins:16
    },
    { id:'w6c7', title:'Fast Fingers', kicker:'Keyboard shortcuts', type:'mcq',
      story:'You just copied a formula, but you only want the resulting numbers pasted — not the formula itself, so it won\'t break when the source moves.',
      task:'Which shortcut pastes values only?',
      options:['Ctrl + Space','Ctrl + Shift + V','Shift + Space','Ctrl + /'], answer:1,
      hints:['This isn\'t about selecting rows or columns.','It\'s specifically about how something gets pasted.','Ctrl+Shift+V is the "paste values only" shortcut.'],
      explain:'Ctrl+Shift+V pastes just the calculated values, stripping out the formula — useful when you want to "freeze" a result. Ctrl+Space selects a column, Shift+Space selects a row, Ctrl+/ lists all shortcuts.', xp:12, coins:6
    },
    { id:'w6c8', title:'Ready to Send', kicker:'Exporting', type:'mcq',
      story:'A client without a Google account needs your report as a file they can open offline in Excel.',
      task:'Which menu path lets you export the sheet as an .xlsx file?',
      options:['File > Share','File > Download > Microsoft Excel (.xlsx)','Format > Number','Insert > Chart'], answer:1,
      hints:['You need a file, not a shared link.','The File menu has a Download submenu with format choices.','One of those choices is the Excel format.'],
      explain:'File > Download offers Excel, PDF, CSV and more — perfect for sending reports to people without Sheets access, or for offline archiving.', xp:12, coins:6
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w7', icon:'🧠', name:'Logical Operators', tagline:'Teaching Sheets to Decide',
  lesson:{
    title:'TRUE, FALSE, and Everything Between',
    prof:`Logical operators compare two values and hand back a simple verdict: TRUE or FALSE. Combine them with IF, AND, OR, and NOT and your spreadsheet starts making real decisions — like a tiny, tireless intern.`,
    points:[
      '<code>=</code> equal to, <code>&lt;&gt;</code> not equal to, <code>&gt;</code> greater than, <code>&lt;</code> less than, <code>&gt;=</code> at least, <code>&lt;=</code> at most.',
      '<code>=IF(A1&gt;100,"Over Budget","Within Budget")</code> — one condition, one outcome per branch.',
      '<code>=AND(B1&gt;=50,C1&lt;100)</code> — every condition must be TRUE.',
      '<code>=OR(D1="Yes",E1="Confirmed")</code> — at least one condition must be TRUE.',
      '<code>=NOT(F1="Paid")</code> — flips a TRUE/FALSE result.',
      'Nest them: <code>=IF(AND(A1&gt;50,OR(B1="Approved",C1="Pending")),"Go","Stop")</code>.'
    ],
    example:'A loan approval sheet: =IF(AND(Score>=700,Income>=30000),"Approved","Review") auto-decides who needs a human to look twice.'
  },
  challenges:[
    { id:'w7c1', title:'Compare the Basics', kicker:'Comparison operators', type:'mcq',
      story:'Quick check before we combine operators into formulas.',
      task:'Which operator means "not equal to"?',
      options:['=','<>','>=','<='], answer:1,
      hints:['Equal to uses a plain =.','"Not equal" needs two symbols together.','It looks like angle brackets facing away from each other: <>.'],
      explain:'<> means "not equal to" in Sheets — so =A1<>100 is TRUE whenever A1 is anything other than 100.', xp:10, coins:5
    },
    { id:'w7c2', title:'Budget Flag, Take Two', kicker:'IF', type:'formula',
      story:'Finance revisits the budget check: over 100 should read "Over Budget", otherwise "Within Budget".',
      task:'In B1, flag A1 as "Over Budget" if greater than 100, else "Within Budget".',
      grid:{ cols:6, rows:8, data:{A1:145} },
      target:{ cell:'B1', value:'Over Budget', mustUse:['IF'] },
      hints:['Same shape as before: =IF(test,true-result,false-result).','The test is A1>100.','Try =IF(A1>100,"Over Budget","Within Budget").'],
      explain:'=IF(A1>100,"Over Budget","Within Budget") — the same IF pattern as before, now with clearer labels.', xp:15, coins:8
    },
    { id:'w7c3', title:'Both Must Be True', kicker:'AND', type:'formula',
      story:'A form entry is only "Valid" if B1 is at least 50 AND C1 is under 100. Miss either condition and it\'s "Invalid".',
      task:'In D1, mark "Valid" only if B1>=50 AND C1<100.',
      grid:{ cols:6, rows:8, data:{B1:60, C1:80} },
      target:{ cell:'D1', value:'Valid', mustUse:['AND'] },
      hints:['AND() takes multiple conditions and needs ALL of them TRUE.','Wrap it inside IF: =IF(AND(cond1,cond2),"Valid","Invalid").','Try =IF(AND(B1>=50,C1<100),"Valid","Invalid").'],
      explain:'AND() only returns TRUE when every condition inside it is TRUE — a strict all-or-nothing gate.', xp:18, coins:10
    },
    { id:'w7c4', title:'Either Will Do', kicker:'OR', type:'formula',
      story:'An order can proceed if D1 is "Yes" OR E1 is "Confirmed" — just one is enough.',
      task:'In F1, show "Proceed" if D1="Yes" OR E1="Confirmed", else "Hold".',
      grid:{ cols:6, rows:8, data:{D1:'No', E1:'Confirmed'} },
      target:{ cell:'F1', value:'Proceed', mustUse:['OR'] },
      hints:['OR() only needs ONE condition to be TRUE.','Wrap it in IF: =IF(OR(cond1,cond2),"Proceed","Hold").','Try =IF(OR(D1="Yes",E1="Confirmed"),"Proceed","Hold").'],
      explain:'OR() is far more forgiving than AND() — any single TRUE condition is enough to pass the whole test.', xp:18, coins:10
    },
    { id:'w7c5', title:'Flip the Switch', kicker:'NOT', type:'formula',
      story:'F1 tracks payment status. You need the opposite label: if F1 is NOT "Paid", show "Unpaid".',
      task:'In G1, show "Unpaid" if F1 is not equal to "Paid" (use NOT), else "Paid".',
      grid:{ cols:6, rows:8, data:{F1:'Pending'} },
      target:{ cell:'G1', value:'Unpaid', mustUse:['NOT'] },
      hints:['NOT() reverses a TRUE/FALSE result.','=IF(NOT(F1="Paid"),"Unpaid","Paid") reads almost like English.','Type it into G1: =IF(NOT(F1="Paid"),"Unpaid","Paid").'],
      explain:'NOT(F1="Paid") flips the logic — TRUE becomes FALSE and vice versa, useful for "everything except this one case" rules.', xp:18, coins:10
    },
    { id:'w7c6', title:'Boss: Nest Your Logic', kicker:'Nested AND/OR/IF', type:'formula', boss:true,
      story:'Final gate: proceed ("Go") only if A1 > 50 AND (B1 is "Approved" OR C1 is "Pending"). Anything else: "Stop".',
      task:'In D1, build the nested formula described above.',
      grid:{ cols:6, rows:8, data:{A1:65, B1:'Approved', C1:'Rejected'} },
      target:{ cell:'D1', value:'Go', mustUse:['IF','AND','OR'] },
      hints:['Build from the inside out: first the OR, then wrap it in AND with A1>50, then wrap that whole thing in IF.','=IF(AND(A1>50,OR(B1="Approved",C1="Pending")),"Go","Stop").','Double-check parentheses — every opening one needs a matching closer.'],
      explain:'Nesting lets one formula express multi-layered business rules — exactly how real approval workflows get automated.', xp:28, coins:18
    },
    { id:'w7c7', title:'Cell Value or Literal?', kicker:'Dynamic vs static', type:'mcq',
      story:'Two colleagues write formulas differently: one uses =A1+B1, the other uses =100+200. A month later the inputs change.',
      task:'Which formula automatically updates when the underlying numbers change?',
      options:['=100+200 (literal values)','=A1+B1 (cell references)','Neither updates automatically','Both update identically either way'], answer:1,
      hints:['A literal value is baked into the formula text itself — it can\'t react to anything.','A cell reference points at a living cell whose content can change.','Only one of these two can be dynamic.'],
      explain:'=A1+B1 is dynamic: change A1 or B1 and the formula recalculates instantly. =100+200 is frozen forever at 300 — great for quick one-off math, bad for anything meant to update.', xp:15, coins:8
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w8', icon:'🎯', name:'Intermediate Formulas', tagline:'Conditional Counting & Summing',
  lesson:{
    title:'COUNTIF, SUMIF & Friends',
    prof:`These functions add a rule to counting and summing: "only count/sum the rows that match this condition." The *S suffix (COUNTIFS, SUMIFS) means "more than one condition at once."`,
    points:[
      '<code>=COUNTIF(A2:A100,"Completed")</code> counts only cells matching "Completed".',
      '<code>=SUMIF(B2:B100,"Electronics",C2:C100)</code> sums column C wherever column B says "Electronics".',
      '<code>=AVERAGEIF(D2:D100,"&gt;80",D2:D100)</code> averages only values over 80.',
      '<code>=COUNTIFS(A2:A100,"Yes",B2:B100,"&gt;10")</code> — multi-condition COUNTIF.',
      '<code>=SUMIFS(C2:C100,A2:A100,"Confirmed",B2:B100,"Electronics")</code> — multi-condition SUMIF.'
    ],
    example:'An order tracker sums Electronics revenue only, or counts how many orders are Confirmed AND for Electronics, all without a single manual filter.'
  },
  challenges:[
    { id:'w8c1', title:'Count the Completed', kicker:'COUNTIF', type:'formula',
      story:'A task tracker lists statuses in column A. HR wants to know how many tasks say "Completed".',
      task:'In B1, count how many cells in A1:A6 equal "Completed".',
      grid:{ cols:6, rows:8, data:{A1:'Completed',A2:'Pending',A3:'Completed',A4:'Completed',A5:'Pending',A6:'In Progress'} },
      target:{ cell:'B1', value:3, mustUse:['COUNTIF'] },
      hints:['COUNTIF takes a range and a condition to match.','Syntax: =COUNTIF(range,"criterion").','Try =COUNTIF(A1:A6,"Completed").'],
      explain:'=COUNTIF(A1:A6,"Completed") only counts exact matches to "Completed" — case is usually ignored but spelling must match.', xp:18, coins:10
    },
    { id:'w8c2', title:'Electronics Revenue', kicker:'SUMIF', type:'formula',
      story:'Column B holds product categories, column C holds sale amounts. Finance wants the total for "Electronics" only.',
      task:'In D1, sum C1:C5 where B1:B5 equals "Electronics".',
      grid:{ cols:6, rows:8, data:{B1:'Electronics',C1:500,B2:'Clothing',C2:300,B3:'Electronics',C3:700,B4:'Clothing',C4:200,B5:'Electronics',C5:150} },
      target:{ cell:'D1', value:1350, mustUse:['SUMIF'] },
      hints:['SUMIF needs three parts: the condition range, the condition, then the range to actually sum.','Syntax: =SUMIF(condition_range,"criterion",sum_range).','Try =SUMIF(B1:B5,"Electronics",C1:C5).'],
      explain:'=SUMIF(B1:B5,"Electronics",C1:C5) checks column B for matches, then adds up the corresponding values from column C.', xp:18, coins:10
    },
    { id:'w8c3', title:'Above-Average Only', kicker:'AVERAGEIF', type:'formula',
      story:'You only want the average of scores that are already above 80 — the "high performers" average.',
      task:'In B1, average the values in A1:A6 that are greater than 80.',
      grid:{ cols:6, rows:8, data:{A1:92,A2:65,A3:88,A4:74,A5:95,A6:81} },
      target:{ cell:'B1', value:89, mustUse:['AVERAGEIF'] },
      hints:['AVERAGEIF works like SUMIF/COUNTIF but averages instead.','Syntax: =AVERAGEIF(range,"criterion",average_range).','Try =AVERAGEIF(A1:A6,">80",A1:A6).'],
      explain:'=AVERAGEIF(A1:A6,">80",A1:A6) filters to values over 80 (92, 88, 95, 81) then averages just those — 89.', xp:20, coins:12
    },
    { id:'w8c4', title:'Two Conditions, One Count', kicker:'COUNTIFS', type:'formula',
      story:'You need rows where column A says "Yes" AND column B is greater than 10 — both conditions at once.',
      task:'In C1, count rows where A1:A5="Yes" and B1:B5>10.',
      grid:{ cols:6, rows:8, data:{A1:'Yes',B1:15,A2:'No',B2:20,A3:'Yes',B3:5,A4:'Yes',B4:12,A5:'No',B5:8} },
      target:{ cell:'C1', value:2, mustUse:['COUNTIFS'] },
      hints:['COUNTIFS stacks condition-pairs: range1,criterion1,range2,criterion2…','Syntax: =COUNTIFS(range1,"crit1",range2,"crit2").','Try =COUNTIFS(A1:A5,"Yes",B1:B5,">10").'],
      explain:'=COUNTIFS(A1:A5,"Yes",B1:B5,">10") only counts rows 1 and 4 — both "Yes" AND over 10.', xp:22, coins:14
    },
    { id:'w8c5', title:'Boss: Confirmed Electronics', kicker:'SUMIFS', type:'formula', boss:true,
      story:'Finance now wants revenue only from orders that are BOTH "Confirmed" status AND "Electronics" category — the toughest filter yet.',
      task:'In D1, sum C1:C5 where A1:A5="Confirmed" and B1:B5="Electronics".',
      grid:{ cols:6, rows:8, data:{A1:'Confirmed',B1:'Electronics',C1:500,A2:'Confirmed',B2:'Clothing',C2:300,A3:'Pending',B3:'Electronics',C3:700,A4:'Confirmed',B4:'Electronics',C4:250,A5:'Pending',B5:'Clothing',C5:150} },
      target:{ cell:'D1', value:750, mustUse:['SUMIFS'] },
      hints:['SUMIFS puts the sum range FIRST, unlike SUMIF: =SUMIFS(sum_range,range1,crit1,range2,crit2).','Both conditions must match on the same row to count.','Try =SUMIFS(C1:C5,A1:A5,"Confirmed",B1:B5,"Electronics").'],
      explain:'=SUMIFS(C1:C5,A1:A5,"Confirmed",B1:B5,"Electronics") only sums rows 1 and 4 (500+250=750) — the multi-condition powerhouse of Sheets reporting.', xp:28, coins:18
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w9', icon:'🧭', name:'Lookup Kingdom', tagline:'VLOOKUP, HLOOKUP, XLOOKUP & Text Magic',
  lesson:{
    title:'The GPS of Spreadsheets',
    prof:`Lookups find a needle in a haystack: "find this value, then bring me the info next to it." VLOOKUP searches down a column, HLOOKUP searches across a row, and XLOOKUP is the flexible modern successor to both. We\'ll also cover the text-shaping trio LOWER/UPPER/PROPER, plus SPLIT and TEXTJOIN.`,
    points:[
      '<code>=VLOOKUP("Apple",A2:C100,2,FALSE)</code> — searches column A for "Apple", returns column 2 of that row. FALSE = exact match.',
      '<code>=HLOOKUP("Q1",A1:D5,2,FALSE)</code> — searches row 1 for "Q1", returns row 2 of that column.',
      '<code>=XLOOKUP("Banana",A2:A100,C2:C100,"Not Found")</code> — flexible, works either direction, has a built-in fallback.',
      '<code>=LOWER()</code>, <code>=UPPER()</code>, <code>=PROPER()</code> reshape text case.',
      '<code>=SPLIT(text,delimiter)</code> breaks a string into separate cells; <code>=TEXTJOIN(delimiter,ignore_empty,range)</code> stitches them back together.'
    ],
    example:'A price list has fruit names in column A, prices in column C. =XLOOKUP("Banana",A2:A100,C2:C100,"Not Found") instantly finds Banana\'s price — or politely says "Not Found".'
  },
  challenges:[
    { id:'w9c1', title:'Find the Apple\'s Price', kicker:'VLOOKUP', type:'formula',
      story:'A produce price list has names in column A and prices in column C. Look up the price of "Apple".',
      task:'In E1, VLOOKUP "Apple" in A1:C3, returning column 3 (the price), exact match.',
      grid:{ cols:6, rows:8, data:{A1:'Apple',B1:'Fruit',C1:40,A2:'Banana',B2:'Fruit',C2:20,A3:'Mango',B3:'Fruit',C3:60} },
      target:{ cell:'E1', value:40, mustUse:['VLOOKUP'] },
      hints:['VLOOKUP syntax: =VLOOKUP(search_value,range,column_index,FALSE).','Count from the first column of the range: A is 1, B is 2, C is 3. The price is in C, so column_index is 3.','Try =VLOOKUP("Apple",A1:C3,3,FALSE).'],
      explain:'=VLOOKUP("Apple",A1:C3,3,FALSE) scans column A top-to-bottom for "Apple", then returns the 3rd column of that row: 40. FALSE forces an exact match. Leave it out and VLOOKUP guesses with an approximate match, one of the most common mistakes at work.', xp:20, coins:12
    },
    { id:'w9c2', title:'Read the Row', kicker:'HLOOKUP', type:'formula',
      story:'Quarterly labels sit across row 1, values sit in row 2. Find the value under "Q2".',
      task:'In E1, HLOOKUP "Q2" in A1:D2, returning row 2, exact match.',
      grid:{ cols:6, rows:8, data:{A1:'Q1',B1:'Q2',C1:'Q3',D1:'Q4',A2:100,B2:150,C2:130,D2:170} },
      target:{ cell:'E1', value:150, mustUse:['HLOOKUP'] },
      hints:['HLOOKUP searches across a ROW instead of down a column.','Syntax: =HLOOKUP(search_value,range,row_index,FALSE).','Try =HLOOKUP("Q2",A1:D2,2,FALSE).'],
      explain:'=HLOOKUP("Q2",A1:D2,2,FALSE) scans row 1 for "Q2", then returns the value from row 2 in that same column.', xp:20, coins:12
    },
    { id:'w9c3', title:'The Modern Master', kicker:'XLOOKUP', type:'formula',
      story:'Same fruit price list, but this time use the more flexible XLOOKUP, with a graceful fallback if nothing matches.',
      task:'In E1, XLOOKUP "Banana" in A1:A3, returning matching value from C1:C3, with "Not Found" as the fallback.',
      grid:{ cols:6, rows:8, data:{A1:'Apple',C1:40,A2:'Banana',C2:20,A3:'Mango',C3:60} },
      target:{ cell:'E1', value:20, mustUse:['XLOOKUP'] },
      hints:['XLOOKUP syntax: =XLOOKUP(search_value,search_range,return_range,fallback).','No column counting needed — just point at the two ranges directly.','Try =XLOOKUP("Banana",A1:A3,C1:C3,"Not Found").'],
      explain:'XLOOKUP is direction-agnostic and always defaults to exact match, plus it lets you define exactly what to show when nothing\'s found — cleaner than VLOOKUP\'s #N/A.', xp:22, coins:14
    },
    { id:'w9c4', title:'Case Control', kicker:'LOWER / UPPER / PROPER', type:'formula',
      story:'A messy name entry "sivaADITHYA" needs to become properly capitalised for a certificate: "Sivaadithya".',
      task:'In B1, use PROPER to fix the capitalisation of A1.',
      grid:{ cols:6, rows:8, data:{A1:'sivaADITHYA'} },
      target:{ cell:'B1', value:'Sivaadithya', mustUse:['PROPER'] },
      hints:['PROPER capitalises the first letter of each word.','Syntax: =PROPER(text).','Try =PROPER(A1).'],
      explain:'PROPER standardises messy capitalisation instantly — great for cleaning up names or product titles before a merge.', xp:15, coins:8
    },
    { id:'w9c5', title:'Break It Apart', kicker:'SPLIT', type:'formula',
      story:'One cell has "Apple, Banana, Cherry" jammed together. Separate it into individual cells.',
      task:'In B1, split A1 by the delimiter ", " so results spill into separate cells.',
      grid:{ cols:6, rows:8, data:{A1:'Apple, Banana, Cherry'} },
      target:{ cell:'B1', spill:['Apple','Banana','Cherry'], mustUse:['SPLIT'] },
      hints:['SPLIT breaks text apart at a delimiter you choose.','Syntax: =SPLIT(text,delimiter).','Try =SPLIT(A1,", ").'],
      explain:'=SPLIT(A1,", ") spills "Apple", "Banana", "Cherry" into B1, C1, D1 — the reverse of joining text together.', xp:18, coins:10
    },
    { id:'w9c6', title:'Boss: Stitch It Back', kicker:'TEXTJOIN', type:'formula', boss:true,
      story:'Now do the opposite: three separate fruit cells need to become one clean, comma-separated string for a report.',
      task:'In D1, TEXTJOIN A1:A3 with ", " as the delimiter, ignoring empty cells.',
      grid:{ cols:6, rows:8, data:{A1:'Apple',A2:'Banana',A3:'Cherry'} },
      target:{ cell:'D1', value:'Apple, Banana, Cherry', mustUse:['TEXTJOIN'] },
      hints:['TEXTJOIN syntax: =TEXTJOIN(delimiter,ignore_empty,range).','The delimiter here is ", " and ignore_empty should be TRUE.','Try =TEXTJOIN(", ",TRUE,A1:A3).'],
      explain:'=TEXTJOIN(", ",TRUE,A1:A3) merges a whole range into one tidy string, skipping any blanks along the way — SPLIT\'s natural partner in crime.', xp:22, coins:14
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w10', icon:'🛠', name:'Error Handling', tagline:'Formulas That Fail Gracefully',
  lesson:{
    title:'Catching Errors Before Users See Them',
    prof:`Instead of letting a scary #DIV/0! or #N/A leak into a report, wrap formulas so they fail politely with a friendly message — or a fallback value that keeps downstream formulas working.`,
    points:[
      '<code>=IFERROR(value,value_if_error)</code> catches ANY error and replaces it with a fallback.',
      '<code>=ISERROR(value)</code> just checks — returns TRUE/FALSE without hiding anything.',
      '<code>=IFNA(value,value_if_na)</code> catches ONLY #N/A errors, letting other errors through.',
      '<code>=ISNA(value)</code> specifically checks for #N/A.',
      '<code>=ISNUMBER(value)</code> confirms a cell actually holds a number before you calculate with it.'
    ],
    example:'=IF(ISNUMBER(A2), IFERROR(A2*2,"Err"), "Not a number") — doubles A2 if it\'s numeric, and gracefully handles both bad inputs and calculation errors.'
  },
  challenges:[
    { id:'w10c1', title:'Fallback Instead of Fear', kicker:'IFERROR', type:'formula',
      story:'A division formula (A2/B2) might hit #DIV/0! if B2 is ever blank. Wrap it so it shows "N/A" instead of a scary error.',
      task:'In C2, divide A2 by B2, but show "N/A" instead of any error.',
      grid:{ cols:6, rows:8, data:{A2:100, B2:0} },
      target:{ cell:'C2', value:'N/A', mustUse:['IFERROR'] },
      hints:['IFERROR wraps around a risky formula and gives a fallback.','Syntax: =IFERROR(risky_formula,"fallback").','Try =IFERROR(A2/B2,"N/A").'],
      explain:'=IFERROR(A2/B2,"N/A") lets the formula fail silently and shows a friendly fallback — no more #DIV/0! scaring your report viewers.', xp:18, coins:10
    },
    { id:'w10c2', title:'Just Check, Don\'t Hide', kicker:'ISERROR', type:'formula',
      story:'Before deciding what to do, you first want to know: does A2/B2 actually error out or not?',
      task:'In D2, check whether A2/B2 is an error (TRUE/FALSE), without hiding it.',
      grid:{ cols:6, rows:8, data:{A2:100, B2:0} },
      target:{ cell:'D2', value:true, mustUse:['ISERROR'] },
      hints:['ISERROR just reports TRUE or FALSE — it doesn\'t replace anything.','Syntax: =ISERROR(formula).','Try =ISERROR(A2/B2).'],
      explain:'=ISERROR(A2/B2) returns TRUE here since B2 is 0 — useful inside a bigger IF() when you want custom logic instead of a simple fallback.', xp:18, coins:10
    },
    { id:'w10c3', title:'Only Catch #N/A', kicker:'IFNA', type:'formula',
      story:'A VLOOKUP for "Cat" fails because "Cat" isn\'t in the list — that\'s a #N/A error specifically. Catch just that.',
      task:'In C1, VLOOKUP "Cat" in A1:B2 and show "Not found" only if it\'s a #N/A error.',
      grid:{ cols:6, rows:8, data:{A1:'Dog',B1:5,A2:'Bird',B2:3} },
      target:{ cell:'C1', value:'Not found', mustUse:['IFNA','VLOOKUP'] },
      hints:['IFNA wraps specifically around #N/A-prone formulas like VLOOKUP.','Syntax: =IFNA(lookup_formula,"fallback").','Try =IFNA(VLOOKUP("Cat",A1:B2,2,FALSE),"Not found").'],
      explain:'=IFNA(VLOOKUP("Cat",A1:B2,2,FALSE),"Not found") only intercepts #N/A — if some other unrelated error occurred, IFNA would let it show through, unlike IFERROR which catches everything.', xp:22, coins:14
    },
    { id:'w10c4', title:'Spot the Missing Match', kicker:'ISNA', type:'formula',
      story:'Same lookup for "Dog" this time — but you just want a TRUE/FALSE check for whether it failed with #N/A.',
      task:'In D1, check whether VLOOKUP "Dog" in A1:B2 returns #N/A.',
      grid:{ cols:6, rows:8, data:{A1:'Dog',B1:5,A2:'Bird',B2:3} },
      target:{ cell:'D1', value:false, mustUse:['ISNA','VLOOKUP'] },
      hints:['ISNA checks specifically for the #N/A error, nothing else.','Syntax: =ISNA(formula).','Try =ISNA(VLOOKUP("Dog",A1:B2,2,FALSE)).'],
      explain:'=ISNA(VLOOKUP("Dog",A1:B2,2,FALSE)) is FALSE here because "Dog" IS found — no #N/A occurred.', xp:20, coins:12
    },
    { id:'w10c5', title:'Boss: The Real-World Mashup', kicker:'ISNUMBER + IFERROR', type:'formula', boss:true,
      story:'Final challenge: build a bulletproof formula that doubles A2 if it\'s a genuine number, otherwise says "Not a number" — and even catches weird calculation errors along the way.',
      task:'In B2, combine ISNUMBER and IFERROR: if A2 is a number, show A2*2 (catching any calc errors as "Err"), else show "Not a number".',
      grid:{ cols:6, rows:8, data:{A2:21} },
      target:{ cell:'B2', value:42, mustUse:['IF','ISNUMBER','IFERROR'] },
      hints:['Start with the outer shell: =IF(ISNUMBER(A2), ..., "Not a number").','Inside the TRUE branch, wrap the actual math in IFERROR: IFERROR(A2*2,"Err").','Full formula: =IF(ISNUMBER(A2),IFERROR(A2*2,"Err"),"Not a number").'],
      explain:'ISNUMBER gates the input, IFERROR guards the calculation. Layered defenses like this are what production-grade sheets look like.', xp:30, coins:20
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w11', icon:'🚀', name:'Advanced Formulas', tagline:'QUERY, FILTER & Dynamic References',
  lesson:{
    title:'Power-User Territory',
    prof:`This is where Sheets starts feeling like a mini database. QUERY lets you write SQL-flavoured commands. FILTER pulls out exactly the rows you want. INDIRECT and ADDRESS let a formula build its OWN references out of text. IMPORTRANGE pulls in data from a completely different spreadsheet.`,
    points:[
      '<code>=MAXIFS(range,crit_range,"crit")</code> / <code>=MINIFS(...)</code> — conditional extremes.',
      '<code>=COUNTUNIQUE(range)</code> counts distinct values.',
      '<code>=FILTER(range,condition1,condition2...)</code> returns only matching rows.',
      '<code>=QUERY(data,"SELECT B,C WHERE D&gt;500",1)</code> — SQL-style SELECT / WHERE / ORDER BY / GROUP BY / LIMIT.',
      '<code>=IMPORTRANGE("url","Sheet!A2:D100")</code> pulls data from another spreadsheet (needs one-time "Allow access"). Try the real workflow: <button class="btn btn-ghost btn-sm" onclick="copyDemoImportUrl()">📋 Copy a demo link</button> then in the sandbox type <code>=IMPORTRANGE("https://docs.google.com/spreadsheets/d/1LAZYLEARNER-DEMO-EXTERNAL-SHEET/edit","A1:C6")</code> — exactly like pasting a real spreadsheet\'s share link.',
      '<code>=INDIRECT("B2")</code> turns text into a live reference; <code>=ADDRESS(2,3)</code> builds a reference string like $C$2.'
    ],
    example:'A regional dashboard: =QUERY(A1:D100,"SELECT B, SUM(C) GROUP BY B",1) turns a thousand raw rows into a clean per-region summary in one line.'
  },
  challenges:[
    { id:'w11c1', title:'Best of the North', kicker:'MAXIFS', type:'formula',
      story:'Column A = Region, column B = Sales. Find the single highest sale, but only counting the "North" region.',
      task:'In D1, find the MAX of B1:B5 where A1:A5="North".',
      grid:{ cols:6, rows:8, data:{A1:'North',B1:400,A2:'South',B2:900,A3:'North',B3:750,A4:'South',B4:300,A5:'North',B5:200} },
      target:{ cell:'D1', value:750, mustUse:['MAXIFS'] },
      hints:['MAXIFS syntax: =MAXIFS(max_range,criteria_range,"criterion").','You want the max of B where A equals "North".','Try =MAXIFS(B1:B5,A1:A5,"North").'],
      explain:'=MAXIFS(B1:B5,A1:A5,"North") only looks at North\'s sales (400, 750, 200) and returns the highest: 750.', xp:20, coins:12
    },
    { id:'w11c2', title:'Worst of the South', kicker:'MINIFS', type:'formula',
      story:'Same data, opposite question: what\'s the lowest sale in the "South" region?',
      task:'In D1, find the MIN of B1:B5 where A1:A5="South".',
      grid:{ cols:6, rows:8, data:{A1:'North',B1:400,A2:'South',B2:900,A3:'North',B3:750,A4:'South',B4:300,A5:'North',B5:200} },
      target:{ cell:'D1', value:300, mustUse:['MINIFS'] },
      hints:['MINIFS is MAXIFS\'s twin, for the smallest value.','Syntax: =MINIFS(min_range,criteria_range,"criterion").','Try =MINIFS(B1:B5,A1:A5,"South").'],
      explain:'=MINIFS(B1:B5,A1:A5,"South") only considers South\'s two sales (900, 300) and returns the smaller: 300.', xp:20, coins:12
    },
    { id:'w11c3', title:'How Many Different?', kicker:'COUNTUNIQUE', type:'formula',
      story:'A signup list has repeat entries. How many genuinely different names are there?',
      task:'In B1, count the unique values in A1:A6.',
      grid:{ cols:6, rows:8, data:{A1:'Rahul',A2:'Priya',A3:'Rahul',A4:'Zoya',A5:'Priya',A6:'Aman'} },
      target:{ cell:'B1', value:4, mustUse:['COUNTUNIQUE'] },
      hints:['COUNTUNIQUE counts distinct values, ignoring repeats.','Syntax: =COUNTUNIQUE(range).','Try =COUNTUNIQUE(A1:A6).'],
      explain:'=COUNTUNIQUE(A1:A6) sees Rahul, Priya, Zoya, Aman as the 4 distinct names, ignoring the repeats.', xp:18, coins:10
    },
    { id:'w11c4', title:'Filter the Winners', kicker:'FILTER', type:'formula',
      story:'You only want rows where Region is "North" AND Sales are over 500 — everything else should vanish from the view.',
      task:'In E1, FILTER A1:C5 to rows where B1:B5="North" and C1:C5>500 (spill starting E1).',
      grid:{ cols:6, rows:8, data:{A1:'Order1',B1:'North',C1:600,A2:'Order2',B2:'South',C2:900,A3:'Order3',B3:'North',C3:300,A4:'Order4',B4:'North',C4:700,A5:'Order5',B5:'South',C5:200} },
      target:{ cell:'E1', spillRows:[['Order1','North',600],['Order4','North',700]], mustUse:['FILTER'] },
      hints:['FILTER syntax: =FILTER(range,condition1,condition2).','Both conditions need to be TRUE for a row to survive.','Try =FILTER(A1:C5,B1:B5="North",C1:C5>500).'],
      explain:'=FILTER(A1:C5,B1:B5="North",C1:C5>500) keeps only Order1 and Order4 — both North AND over 500 — and spills them as a clean mini-table.', xp:24, coins:15
    },
    { id:'w11c5', title:'SQL in a Cell', kicker:'QUERY — SELECT/WHERE', type:'formula',
      story:'A raw dataset needs just two columns, filtered to high performers, without touching the original data.',
      task:'In F1, QUERY A1:C4 to SELECT B,C WHERE C>500 (with 1 header row).',
      grid:{ cols:6, rows:8, data:{A1:'Order',B1:'Region',C1:'Sales',A2:'O1',B2:'North',C2:600,A3:'O2',B3:'South',C3:400,A4:'O3',B4:'North',C4:700} },
      target:{ cell:'F1', spillRows:[['Region','Sales'],['North',600],['North',700]], mustUse:['QUERY'] },
      hints:['QUERY syntax: =QUERY(range,"SELECT ... WHERE ...",headers).','The letters inside the query are the column letters of the sheet: B is Region, C is Sales.','Try =QUERY(A1:C4,"SELECT B, C WHERE C > 500",1).'],
      explain:'QUERY treats your range like a mini-database: SELECT picks columns, WHERE filters rows — SQL syntax, spreadsheet convenience.', xp:26, coins:16
    },
    { id:'w11c6', title:'Group and Total', kicker:'QUERY — GROUP BY', type:'formula',
      story:'Now summarise: total sales per region, not row by row.',
      task:'In F1, QUERY A1:C4 to SELECT B, SUM(C) GROUP BY B (with 1 header row).',
      grid:{ cols:6, rows:8, data:{A1:'Order',B1:'Region',C1:'Sales',A2:'O1',B2:'North',C2:600,A3:'O2',B3:'South',C3:400,A4:'O3',B4:'North',C4:700} },
      target:{ cell:'F1', spillRows:[['Region','sum Sales'],['North',1300],['South',400]], mustUse:['QUERY','GROUP BY'] },
      hints:['GROUP BY collapses rows sharing the same value into one summary row.','SUM() inside SELECT aggregates a numeric column per group.','Try =QUERY(A1:C4,"SELECT B, SUM(C) GROUP BY B",1).'],
      explain:'=QUERY(A1:C4,"SELECT B, SUM(C) GROUP BY B",1) collapses North\'s two rows into one total (1300) — this is how dashboards get built from raw logs.', xp:28, coins:18
    },
    { id:'w11c6i', title:'Bringing In Live Data', kicker:'IMPORTRANGE', type:'formula',
      story:'Your manager keeps regional sales in a totally different spreadsheet. Instead of screenshotting it every week, pull it in live with IMPORTRANGE — using a real shareable link, exactly like the actual feature.',
      task:'Copy the demo link from the lesson (📋 Copy demo link), then in D1 write =IMPORTRANGE("that link","A1:C3") to pull in the header row plus the first two data rows of the demo sales sheet.',
      grid:{ cols:6, rows:8, data:{} },
      target:{ cell:'D1', spillRows:[['Region','Product','Sales'],['North','Widget',420],['South','Gadget',260]], mustUse:['IMPORTRANGE'] },
      hints:['Scroll back to the lesson and tap 📋 Copy demo link to grab the exact URL.','Syntax: =IMPORTRANGE("url","range") — use "A1:C3" as the range.','Paste the copied link as the first argument in quotes, then "A1:C3" as the second: =IMPORTRANGE("https://docs.google.com/spreadsheets/d/1LAZYLEARNER-DEMO-EXTERNAL-SHEET/edit","A1:C3")'],
      explain:'This is the real IMPORTRANGE workflow: grab a spreadsheet\'s share link, name a range on it, and the data spills in live — exactly like pulling from any real external Sheet, just pointed at a demo source that can never go offline mid-lesson.', xp:22, coins:14
    },
    { id:'w11c7', title:'Boss: Text Becomes a Reference', kicker:'INDIRECT + ADDRESS', type:'formula', boss:true,
      story:'You want a formula that builds its OWN cell reference out of plain text — the ultimate flexibility move.',
      task:'In D1, use INDIRECT to fetch the value of the cell named in A1 (A1 contains the text "B2", and B2 contains 77).',
      grid:{ cols:6, rows:8, data:{A1:'B2', B2:77} },
      target:{ cell:'D1', value:77, mustUse:['INDIRECT'] },
      hints:['INDIRECT turns a text string into a real, live reference.','Syntax: =INDIRECT(text_that_looks_like_a_reference).','Since A1 holds the text "B2", try =INDIRECT(A1).'],
      explain:'=INDIRECT(A1) reads the text inside A1 ("B2") and treats it as a live reference, fetching B2\'s value (77). Combine with ADDRESS(row,col) to build that text dynamically from numbers.', xp:26, coins:16
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w12', icon:'🥋', name:'Regex Dojo', tagline:'Pattern Matching, Beginner Belt',
  lesson:{
    title:'Patterns, Not Just Text',
    prof:`Regular expressions ("regex") describe a SHAPE of text rather than exact text. Sheets uses them in REGEXMATCH, REGEXEXTRACT and REGEXREPLACE. We\'ll cover the beginner-friendly core, straight out of the RE2 syntax reference.`,
    points:[
      '<code>.</code> matches any single character. <code>\\d</code> matches any digit. <code>\\w</code> matches any word character.',
      '<code>*</code> = zero or more, <code>+</code> = one or more, <code>?</code> = zero or one.',
      '<code>[abc]</code> matches any ONE of a, b, or c. <code>[A-Za-z]</code> matches any letter.',
      '<code>^</code> anchors the start of the text, <code>$</code> anchors the end.',
      '<code>=REGEXMATCH(text,pattern)</code> returns TRUE/FALSE. <code>=REGEXEXTRACT(text,pattern)</code> pulls out the matching part. <code>=REGEXREPLACE(text,pattern,replacement)</code> swaps matches for something else.'
    ],
    example:'=REGEXMATCH(A1,"^\\d+$") checks if A1 is ALL digits, nothing else — perfect for validating a phone number field.'
  },
  challenges:[
    { id:'w12c1', title:'Digits Only, Please', kicker:'REGEXMATCH + anchors', type:'formula',
      story:'A form field should contain ONLY digits, start to finish — no letters, no spaces.',
      task:'In B1, check whether A1 matches "only digits from start to end" using REGEXMATCH.',
      grid:{ cols:6, rows:8, data:{A1:'98765'} },
      target:{ cell:'B1', value:true, mustUse:['REGEXMATCH'] },
      hints:['^ anchors the start, $ anchors the end — together they mean "the WHOLE string".','\\d+ means "one or more digits".','Try =REGEXMATCH(A1,"^\\d+$").'],
      explain:'^\\d+$ forces the ENTIRE string to be digits — without the anchors, "abc123" would still match because it merely CONTAINS digits somewhere.', xp:20, coins:12
    },
    { id:'w12c2', title:'Pull Out the Numbers', kicker:'REGEXEXTRACT', type:'formula',
      story:'An order ID like "ORD-4521" has the useful part buried inside. Extract just the digits.',
      task:'In B1, extract the digit sequence from A1.',
      grid:{ cols:6, rows:8, data:{A1:'ORD-4521'} },
      target:{ cell:'B1', value:'4521', mustUse:['REGEXEXTRACT'] },
      hints:['\\d+ matches a run of one or more digits.','REGEXEXTRACT pulls out the first matching piece, ignoring the rest.','Try =REGEXEXTRACT(A1,"\\d+").'],
      explain:'=REGEXEXTRACT(A1,"\\d+") scans until it finds a run of digits (4521) and returns just that piece, discarding "ORD-".', xp:20, coins:12
    },
    { id:'w12c3', title:'Letters Only Check', kicker:'Character classes', type:'formula',
      story:'A "Name" field should contain only letters and spaces — no digits, no symbols.',
      task:'In B1, check whether A1 matches "one or more letters" using a character class, from start to end.',
      grid:{ cols:6, rows:8, data:{A1:'Anjali'} },
      target:{ cell:'B1', value:true, mustUse:['REGEXMATCH'] },
      hints:['A character class like [A-Za-z] matches any single letter, upper or lower.','Add + to mean "one or more", and anchors ^ $ to cover the whole string.','Try =REGEXMATCH(A1,"^[A-Za-z]+$").'],
      explain:'[A-Za-z]+ built from a character class + quantifier is the classic "letters only" pattern — swap the class contents to allow different characters.', xp:22, coins:13
    },
    { id:'w12c4', title:'Redact the Numbers', kicker:'REGEXREPLACE', type:'formula',
      story:'Privacy policy: replace every digit in a phone number with "#" before sharing a sample report.',
      task:'In B1, replace every digit in A1 with "#".',
      grid:{ cols:6, rows:8, data:{A1:'9876543210'} },
      target:{ cell:'B1', value:'##########', mustUse:['REGEXREPLACE'] },
      hints:['\\d matches a single digit — no + needed since REGEXREPLACE swaps EVERY match, not just the first.','Syntax: =REGEXREPLACE(text,pattern,replacement).','Try =REGEXREPLACE(A1,"\\d","#").'],
      explain:'=REGEXREPLACE(A1,"\\d","#") swaps every individual digit for "#", masking the whole number while keeping its length visible.', xp:22, coins:13
    },
    { id:'w12c5', title:'Boss: Build the Validator', kicker:'Regex + IF, final exam prep', type:'formula', boss:true,
      story:'Final dojo test: build a single formula that labels A1 "Valid Code" only if it\'s exactly 3 letters followed by 4 digits (like "ABC1234"), else "Invalid".',
      task:'In B1, use REGEXMATCH inside IF to validate the pattern 3 letters + 4 digits, start to end.',
      grid:{ cols:6, rows:8, data:{A1:'ABC1234'} },
      target:{ cell:'B1', value:'Valid Code', mustUse:['IF','REGEXMATCH'] },
      hints:['You need exactly 3 letters, then exactly 4 digits: {n} specifies an exact repeat count.','Pattern: ^[A-Za-z]{3}\\d{4}$','Full formula: =IF(REGEXMATCH(A1,"^[A-Za-z]{3}\\d{4}$"),"Valid Code","Invalid").'],
      explain:'{3} and {4} pin down EXACT counts (not "at least"), and the anchors make sure nothing extra sneaks in before or after — a production-grade validation pattern.', xp:32, coins:22
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w13', icon:'✂', name:'Text & Date Functions', tagline:'Slicing Strings, Taming Dates',
  lesson:{
    title:'Every Cell Is Raw Material',
    prof:`Real-world data is messy: names buried in emails, dates stored as text, prices with stray spaces. LEFT/RIGHT/MID slice text by position, TRIM cleans stray spaces, and the DATE family turns calendar math into a formula instead of a guess.`,
    points:[
      '<code>=LEFT(text,n)</code> / <code>=RIGHT(text,n)</code> grab characters from the start or end. <code>=MID(text,start,n)</code> grabs from the middle.',
      '<code>=LEN(text)</code> counts characters. <code>=TRIM(text)</code> strips extra spaces (but keeps single spaces between words).',
      '<code>=FIND(needle,text)</code> returns the position of a substring — useful before slicing with MID.',
      '<code>=DATE(year,month,day)</code> builds a real date. <code>=YEAR(d)</code>, <code>=MONTH(d)</code>, <code>=DAY(d)</code> pull the pieces back out.',
      '<code>=DATEDIF(start,end,"Y"/"M"/"D")</code> calculates age, tenure, or days-between — the unit letter controls the granularity.',
      '<code>=ROUND(n,digits)</code>, <code>=ROUNDUP</code>, <code>=ROUNDDOWN</code> control precision; <code>=ABS(n)</code> strips a negative sign.'
    ],
    example:'A username like "rahul.verma@co.com" — =LEFT(A1,FIND(".",A1)-1) grabs "rahul" by finding the dot first, then slicing everything before it.'
  },
  challenges:[
    { id:'w13c1', title:'First Three Letters', kicker:'LEFT', type:'formula',
      story:'A product code system uses the first 3 letters of the category name as a prefix.',
      task:'In B1, grab the first 3 characters of A1.',
      grid:{ cols:6, rows:8, data:{A1:'Furniture'} },
      target:{ cell:'B1', value:'Fur', mustUse:['LEFT'] },
      hints:['LEFT syntax: =LEFT(text,number_of_characters).','You want the first 3 characters of A1.','Try =LEFT(A1,3).'],
      explain:'=LEFT(A1,3) reads from the very start of the text and grabs exactly 3 characters: "Fur".', xp:16, coins:9
    },
    { id:'w13c2', title:'Last Four Digits', kicker:'RIGHT', type:'formula',
      story:'For security, only the last 4 digits of a card number should ever be shown.',
      task:'In B1, grab the last 4 characters of A1.',
      grid:{ cols:6, rows:8, data:{A1:'4512778893324521'} },
      target:{ cell:'B1', value:'4521', mustUse:['RIGHT'] },
      hints:['RIGHT syntax: =RIGHT(text,number_of_characters).','You want the last 4 characters.','Try =RIGHT(A1,4).'],
      explain:'=RIGHT(A1,4) counts backwards from the end of the text and grabs the last 4 characters: "4521".', xp:16, coins:9
    },
    { id:'w13c3', title:'Grab the Middle', kicker:'MID', type:'formula',
      story:'A date stored as "2026-06-09" needs just the month — that\'s characters 6 through 7.',
      task:'In B1, grab 2 characters from A1 starting at position 6.',
      grid:{ cols:6, rows:8, data:{A1:'2026-06-09'} },
      target:{ cell:'B1', value:'06', mustUse:['MID'] },
      hints:['MID syntax: =MID(text,start_position,number_of_characters).','Position 6 is right after the first dash.','Try =MID(A1,6,2).'],
      explain:'=MID(A1,6,2) starts counting at character 6 ("0" of "06") and grabs 2 characters, landing exactly on the month.', xp:18, coins:10
    },
    { id:'w13c4', title:'Clean the Spaces', kicker:'TRIM', type:'formula',
      story:'A pasted-in name has stray leading/trailing spaces messing up a VLOOKUP elsewhere.',
      task:'In B1, clean up the extra spaces around and inside A1.',
      grid:{ cols:6, rows:8, data:{A1:'   Zoya   Khan   '} },
      target:{ cell:'B1', value:'Zoya Khan', mustUse:['TRIM'] },
      hints:['TRIM removes leading/trailing spaces AND collapses doubled-up internal spaces to one.','Syntax: =TRIM(text).','Try =TRIM(A1).'],
      explain:'=TRIM(A1) strips the outer padding and squashes the double space in the middle down to one — the classic fix for copy-pasted data.', xp:16, coins:9
    },
    { id:'w13c5', title:'Find, Then Slice', kicker:'FIND + LEFT combo', type:'formula',
      story:'Pull just the username out of an email address — everything before the "@".',
      task:'In B1, find the position of "@" in A1, then LEFT that many characters minus one.',
      grid:{ cols:6, rows:8, data:{A1:'rahul.verma@co.com'} },
      target:{ cell:'B1', value:'rahul.verma', mustUse:['LEFT','FIND'] },
      hints:['FIND("@",A1) tells you WHERE the @ sits.','LEFT needs a character count, not a position — subtract 1 so the @ itself isn\'t included.','Try =LEFT(A1,FIND("@",A1)-1).'],
      explain:'FIND locates the @ at position 12; LEFT then grabs everything before it (12-1=11 characters) — a formula pair you\'ll reuse constantly.', xp:24, coins:15
    },
    { id:'w13c6', title:'How Many Days?', kicker:'DATEDIF', type:'formula',
      story:'An employee joined on a date in A1; today is stored in B1. HR wants the tenure in whole days.',
      task:'In C1, calculate the number of days between A1 and B1 using DATEDIF with unit "D".',
      grid:{ cols:6, rows:8, data:{A1:'2026-01-01', B1:'2026-01-31'} },
      target:{ cell:'C1', value:30, mustUse:['DATEDIF'] },
      hints:['DATEDIF syntax: =DATEDIF(start_date,end_date,unit).','"D" as the unit means whole days.','Try =DATEDIF(A1,B1,"D").'],
      explain:'=DATEDIF(A1,B1,"D") counts the whole days between Jan 1 and Jan 31: 30 days.', xp:22, coins:13
    },
    { id:'w13c7', title:'Boss: Round Trip Price', kicker:'ROUND + ABS', type:'formula', boss:true,
      story:'A refund calculation produced a negative, oddly-precise number. Make it positive and round it to 2 decimal places for the invoice.',
      task:'In B1, take the absolute value of A1 and round it to 2 decimals.',
      grid:{ cols:6, rows:8, data:{A1:-149.6666} },
      target:{ cell:'B1', value:149.67, mustUse:['ROUND','ABS'] },
      hints:['ABS strips the negative sign first: ABS(A1).','Then wrap that in ROUND(...,2) for 2 decimal places.','Try =ROUND(ABS(A1),2).'],
      explain:'ABS(A1) turns -149.6666 into 149.6666, and ROUND(...,2) tidies it to 149.67 — clean, positive, invoice-ready.', xp:28, coins:18
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w14', icon:'🎯', name:'INDEX / MATCH & Sorting', tagline:'The Lookup Everyone Eventually Learns',
  lesson:{
    title:'Beyond VLOOKUP',
    prof:`VLOOKUP can only search left-to-right and breaks if columns get reordered. INDEX+MATCH fixes both problems: MATCH finds the POSITION of something, and INDEX fetches whatever sits at that position — in ANY direction. It's the pairing most spreadsheet professionals reach for by default.`,
    points:[
      '<code>=MATCH(value,range,0)</code> returns the POSITION of value inside range (0 = exact match).',
      '<code>=INDEX(range,row_num)</code> returns whatever sits at that row inside range.',
      'Combined: <code>=INDEX(returnRange,MATCH(lookupValue,lookupRange,0))</code> — MATCH finds "where", INDEX fetches "what".',
      'Unlike VLOOKUP, INDEX+MATCH can look LEFT — the return column doesn\'t have to be to the right of the lookup column.',
      '<code>=SORT(range,col,is_ascending)</code> sorts a range with a formula, without touching the original data.',
      '<code>=CHOOSE(index,opt1,opt2,...)</code> and <code>=SWITCH(value,case1,result1,...,default)</code> pick between options by formula.'
    ],
    example:'A price list has Product in column B, Price in column A (price on the LEFT of the name — VLOOKUP can\'t do this). =INDEX(A:A,MATCH("Notebook",B:B,0)) fetches the price anyway.'
  },
  challenges:[
    { id:'w14c1', title:'Where Is It?', kicker:'MATCH', type:'formula',
      story:'Before you can fetch a value, you need to know WHERE it lives. Find the position of "Priya" in the list.',
      task:'In C1, find the exact position of "Priya" within A1:A5.',
      grid:{ cols:6, rows:8, data:{A1:'Rahul',A2:'Zoya',A3:'Priya',A4:'Aman',A5:'Neha'} },
      target:{ cell:'C1', value:3, mustUse:['MATCH'] },
      hints:['MATCH syntax: =MATCH(value,range,0) — the 0 means "exact match only".','"Priya" sits in the 3rd position of the list.','Try =MATCH("Priya",A1:A5,0).'],
      explain:'=MATCH("Priya",A1:A5,0) scans the range and reports that "Priya" is the 3rd item — a position, not the value itself.', xp:20, coins:12
    },
    { id:'w14c2', title:'Fetch by Position', kicker:'INDEX', type:'formula',
      story:'Now the reverse: you know the position (3), fetch what\'s actually sitting there.',
      task:'In C1, return the 3rd value from the range A1:A5.',
      grid:{ cols:6, rows:8, data:{A1:'Rahul',A2:'Zoya',A3:'Priya',A4:'Aman',A5:'Neha'} },
      target:{ cell:'C1', value:'Priya', mustUse:['INDEX'] },
      hints:['INDEX syntax: =INDEX(range,row_number).','You want position 3 from A1:A5.','Try =INDEX(A1:A5,3).'],
      explain:'=INDEX(A1:A5,3) jumps straight to the 3rd cell in the range and returns its value: "Priya".', xp:18, coins:11
    },
    { id:'w14c3', title:'The Classic Combo', kicker:'INDEX + MATCH', type:'formula',
      story:'Now do it in one move: look up a name and fetch the score sitting next to it, without VLOOKUP.',
      task:'In D1, use INDEX+MATCH to fetch the score for "Aman" (names in A1:A5, scores in B1:B5).',
      grid:{ cols:6, rows:8, data:{A1:'Rahul',B1:88,A2:'Zoya',B2:91,A3:'Priya',B3:76,A4:'Aman',B4:95,A5:'Neha',B5:82} },
      target:{ cell:'D1', value:95, mustUse:['INDEX','MATCH'] },
      hints:['First MATCH finds WHERE "Aman" sits in A1:A5.','Then INDEX uses that position to fetch from B1:B5 instead.','Try =INDEX(B1:B5,MATCH("Aman",A1:A5,0)).'],
      explain:'MATCH finds "Aman" at position 4; INDEX then returns the 4th value from B1:B5 (95) — the same result as VLOOKUP, but able to look in any direction.', xp:26, coins:16
    },
    { id:'w14c4', title:'Boss: Look Left', kicker:'INDEX + MATCH beats VLOOKUP', type:'formula', boss:true,
      story:'The price is in column A, the product name is in column B — to the RIGHT of what you want. VLOOKUP can\'t look backwards. INDEX+MATCH can.',
      task:'In D1, fetch the price for "Notebook" (prices in A1:A4, names in B1:B4).',
      grid:{ cols:6, rows:8, data:{A1:120,B1:'Pen',A2:45,B2:'Eraser',A3:80,B3:'Notebook',A4:200,B4:'Bag'} },
      target:{ cell:'D1', value:80, mustUse:['INDEX','MATCH'] },
      hints:['MATCH finds where "Notebook" sits in B1:B4.','INDEX then fetches from A1:A4 — the column to the LEFT.','Try =INDEX(A1:A4,MATCH("Notebook",B1:B4,0)).'],
      explain:'This is the exact scenario VLOOKUP fails at: the answer column sits to the left of the lookup column. INDEX+MATCH doesn\'t care about direction — it just needs a position and a range.', xp:32, coins:20
    },
    { id:'w14c5', title:'Sort Without Touching the Data', kicker:'SORT', type:'formula',
      story:'You need a ranked leaderboard, but the original score list must stay in its original order elsewhere.',
      task:'In D1, SORT A1:B4 by column 2 (score), descending.',
      grid:{ cols:6, rows:8, data:{A1:'Zoya',B1:70,A2:'Rahul',B2:95,A3:'Neha',B3:88,A4:'Aman',B4:60} },
      target:{ cell:'D1', spillRows:[['Rahul',95],['Neha',88],['Zoya',70],['Aman',60]], mustUse:['SORT'] },
      hints:['SORT syntax: =SORT(range,sort_column,is_ascending).','Column 2 is the score column; FALSE means descending.','Try =SORT(A1:B4,2,FALSE).'],
      explain:'=SORT(A1:B4,2,FALSE) reorders the rows by score, highest first, and spills a brand-new ranked table — the source data never moves.', xp:26, coins:16
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w15', icon:'🎲', name:'Beyond the Grid', tagline:'Charts, Automation & Sharing Superpowers',
  lesson:{
    title:'Sheets Is More Than Formulas',
    prof:`The real power tools in Sheets rarely live in a cell. Charts turn numbers into a story, checkboxes and named ranges make sheets self-documenting, ARRAYFORMULA and Apps Script automate the boring parts, and IMPORT functions pull in the outside world.`,
    points:[
      '<b>Charts:</b> select data → Insert → Chart. Sheets suggests a chart type, but you can always override it in the Chart editor.',
      '<b>Named ranges</b> (Data → Named ranges) let a formula say <code>=SUM(Q1_Sales)</code> instead of <code>=SUM(B2:B40)</code> — self-documenting and immune to accidental range shifts.',
      '<b>Checkboxes</b> (Insert → Checkbox, or Data validation → Checkbox) store TRUE/FALSE in a cell — perfect for to-do trackers feeding a COUNTIF.',
      '<code>=ARRAYFORMULA(A1:A100*B1:B100)</code> applies one formula down an entire range at once, instead of copy-pasting it 100 times.',
      '<code>=IMPORTRANGE(url,range)</code> pulls live data from another spreadsheet — grab the URL, name a range, done. This app ships a working demo source: <button class="btn btn-ghost btn-sm" onclick="copyDemoImportUrl()">📋 Copy demo link</button> then try <code>=IMPORTRANGE("[demo link]","A1:C6")</code> in the sandbox for real spilled results. <code>=IMPORTHTML(url,"table",1)</code> and <code>=IMPORTXML(url,xpath)</code> pull data straight from web pages (conceptual only — no network access here).',
      '<b>Apps Script</b> (Extensions → Apps Script) is JavaScript that runs inside your sheet — custom functions, triggers, and full automations. <b>Macros</b> (Extensions → Macros → Record macro) capture your clicks as a replayable script without writing any code.',
      'Google <b>Forms</b> can write every submission straight into a linked Sheet, turning a form into a live database.'
    ],
    example:'A quiz built in Google Forms auto-populates a response Sheet; a QUERY formula on that sheet then builds a live leaderboard — zero manual copy-pasting, ever.'
  },
  challenges:[
    { id:'w15c1', title:'Picking a Chart', kicker:'Insert > Chart', type:'mcq',
      story:'You have monthly revenue for 12 months and want to show the trend over time at a glance.',
      options:['Line chart','Pie chart','Scatter chart with no trendline','A single merged cell'], answer:0,
      hints:['Trends over TIME are what line charts are built for.','Pie charts compare parts of a single whole, not a sequence.','Twelve months in order is a timeline, not a collection of separate shares.'],
      explain:'Line charts are the default choice for showing change over a continuous sequence like months — pie charts are for a snapshot breakdown of one moment.', xp:12, coins:6
    },
    { id:'w15c2', title:'One Formula, Whole Column', kicker:'ARRAYFORMULA', type:'mcq',
      story:'You want C1:C500 to each equal A times B, without dragging a formula down 500 rows or leaving blank cells for future rows.',
      options:['Wrap the formula in ARRAYFORMULA and put it once in C1','Copy-paste the formula into all 500 cells manually','Use a checkbox instead','It can\'t be done in Sheets'], answer:0,
      hints:['ARRAYFORMULA is designed to expand ONE formula across a whole range automatically.','It also keeps working if new rows get added below.','No dragging, no copy-paste needed.'],
      explain:'=ARRAYFORMULA(A1:A500*B1:B500) in a single cell (C1) computes the whole column at once and even covers rows you add later.', xp:16, coins:9
    },
    { id:'w15c3', title:'Self-Documenting Ranges', kicker:'Named ranges', type:'mcq',
      story:'A formula reads =SUM(Q1_Revenue) instead of =SUM(B2:B90). How was that made possible?',
      options:['Data → Named ranges, giving B2:B90 the name "Q1_Revenue"','It\'s a typo that Sheets auto-corrected','Renaming the sheet tab','Impossible — ranges can\'t have names'], answer:0,
      hints:['Sheets lets you assign a plain-English name to any range.','Once named, that word can be used anywhere a range reference would go.','Find it under the Data menu.'],
      explain:'Named ranges (Data → Named ranges) turn cryptic references into readable labels, and they auto-adjust if rows are inserted inside the range.', xp:14, coins:8
    },
    { id:'w15c4', title:'Recording Without Coding', kicker:'Macros', type:'mcq',
      story:'You do the same 6-click formatting routine every Monday and want Sheets to replay it for you — without learning to code.',
      options:['Extensions → Macros → Record macro','Write a VLOOKUP','Insert a checkbox','Rename the sheet'], answer:0,
      hints:['This feature literally watches your clicks and keystrokes.','It then saves them as a replayable, one-click action.','No JavaScript required — that\'s what Apps Script is for if you DO want to code.'],
      explain:'Record macro captures your exact sequence of actions and lets you replay it (even bind it to a keyboard shortcut) — the no-code path to automation, while Apps Script is the code-it-yourself path.', xp:14, coins:8
    },
    { id:'w15c5', title:'Pulling in a Live Table', kicker:'IMPORTHTML / IMPORTXML', type:'mcq',
      story:'A public webpage has an HTML table of exchange rates you want mirrored live inside your sheet.',
      options:['=IMPORTHTML(url,"table",1)','=VLOOKUP(url,A:A,1,0)','=CONCATENATE(url)','Copy-paste it once, forever frozen'], answer:0,
      hints:['This function is specifically built to grab an HTML table or list from a web page.','The "1" picks which table on the page, if there are several.','It refreshes automatically as the source page updates.'],
      explain:'=IMPORTHTML(url,"table",1) pulls a live table straight off a webpage into your sheet — IMPORTXML does the same for more general page elements using an XPath.', xp:16, coins:9
    },
    { id:'w15c6', title:'Boss: Forms to Live Dashboard', kicker:'Google Forms + QUERY', type:'mcq', boss:true,
      story:'A daily feedback form should feed a live-updating summary dashboard with zero manual work after setup.',
      options:['Link the Form to a response Sheet, then build a QUERY/pivot on that sheet','Manually retype every response into a second sheet','Screenshot the form results daily','Ask each respondent to also fill a separate spreadsheet'], answer:0,
      hints:['Google Forms can write every submission directly into a Sheet automatically.','Once responses land in a sheet, formulas like QUERY or a Pivot Table can summarise them live.','The whole point is that no human re-types anything.'],
      explain:'A linked Form writes each response as a new row the instant it\'s submitted; a QUERY or Pivot Table built on top of that sheet then updates itself — a fully automated feedback-to-dashboard pipeline.', xp:24, coins:16
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w16', icon:'📗', name:'Excel Bridge', tagline:'Same Brain, Different Ribbon',
  lesson:{
    title:'Crossing Over to Microsoft Excel',
    prof:`Everything you\'ve learned transfers — the formula logic is nearly identical. What changes is the toolbar, a handful of Excel-only features, and a few naming differences. This world is a translation guide, not a restart.`,
    points:[
      '<b>Ribbon vs menus:</b> Excel groups commands into a "Ribbon" (Home, Insert, Data, Formulas tabs) instead of Sheets\' simple menu bar — same commands, different geography.',
      '<b>Power Query</b> (Data → Get & Transform) is Excel\'s heavyweight data-cleaning tool — merging, reshaping and cleaning messy source data before it even hits a sheet. Sheets has no direct equivalent; IMPORTRANGE/QUERY cover a slice of this.',
      '<b>Macros use VBA</b> (Visual Basic for Applications) instead of Apps Script\'s JavaScript — same idea (record or code your automation), different language underneath.',
      '<b>Goal Seek &amp; Solver</b> (Data tab) work backwards: tell Excel the RESULT you want, and it finds the input that produces it — useful for "what interest rate gets me to this monthly payment?"',
      '<b>Excel Tables</b> (Insert → Table) turn a range into a structured, auto-expanding object with named columns (<code>=SUM(Sales[Amount])</code>) — Google Sheets has its own version: Format → Convert to table.',
      'Function-wise almost everything matches 1:1 (SUM, IF, VLOOKUP, INDEX/MATCH). XLOOKUP exists in both. Excel adds a few of its own like <code>TEXTSPLIT</code>, <code>LET</code>, and <code>@</code>, which means "only the value from this row". In both apps a formula can fill several cells at once; this is called spilling.',
      '<b>Files:</b> Excel saves as .xlsx locally (or to OneDrive); Sheets autosaves to Google Drive continuously — there\'s no explicit "Save" button in Sheets because there\'s nothing to lose.'
    ],
    example:'A finance team building a loan calculator would reach for Goal Seek in Excel ("what payment hits exactly $0 balance after 60 months?") — a feature Sheets doesn\'t have a built-in equivalent for.'
  },
  challenges:[
    { id:'w16c1', title:'Working Backwards', kicker:'Goal Seek', type:'mcq',
      story:'You know the monthly payment you WANT. You need Excel to figure out what interest rate produces exactly that payment.',
      options:['Data → What-If Analysis → Goal Seek','SUMIFS','Conditional formatting','Freeze panes'], answer:0,
      hints:['This tool works in reverse: you set the desired OUTPUT, and it solves for the INPUT.','It lives under the Data tab\'s "What-If Analysis" menu.','Google Sheets has no exact built-in equivalent to this one.'],
      explain:'Goal Seek adjusts one input cell until a target output cell hits the value you specify — a "solve backwards" tool with no direct Sheets equivalent.', xp:14, coins:8
    },
    { id:'w16c2', title:'Excel\'s Automation Language', kicker:'VBA vs Apps Script', type:'mcq',
      story:'You want to record and later edit a macro in Excel. What language will the recorded code actually be written in?',
      options:['VBA (Visual Basic for Applications)','JavaScript','Python','SQL'], answer:0,
      hints:['Excel macros are built on Microsoft\'s own scripting language, distinct from Sheets\' JavaScript-based Apps Script.','It\'s been part of Office for decades.','The acronym starts with "Visual Basic".'],
      explain:'Excel macros run on VBA; Google Sheets\' equivalent (Apps Script) runs on JavaScript — same automation concept, different language underneath.', xp:12, coins:7
    },
    { id:'w16c3', title:'Structured Data, Not Just a Range', kicker:'Excel Tables', type:'mcq',
      story:'You want a range that auto-expands as you add rows, with formulas that reference column NAMES instead of cell letters.',
      options:['Insert → Table','Freeze the top row','Merge cells','Insert → Chart'], answer:0,
      hints:['This turns a plain range into a self-expanding, named-column object.','Formulas referencing it look like =SUM(TableName[ColumnName]) instead of =SUM(B2:B40).','It\'s under the Insert tab.'],
      explain:'Excel Tables auto-grow as you add rows and let formulas use readable column names — in Google Sheets the same idea is Format → Convert to table.', xp:16, coins:9
    },
    { id:'w16c4', title:'Boss: The Great Function Overlap', kicker:'Cross-platform formulas', type:'mcq', boss:true,
      story:'You just built a spreadsheet in Google Sheets using INDEX, MATCH, IF and SUMIFS, and need to hand it to a colleague who only has Microsoft Excel.',
      options:['It will work almost unchanged — these functions exist in both, with matching syntax','It must be entirely rebuilt from scratch, function by function','Excel doesn\'t support IF statements','Only VLOOKUP survives the switch, everything else breaks'], answer:0,
      hints:['The vast majority of core functions — SUM, IF, INDEX, MATCH, SUMIFS, VLOOKUP — share the exact same name and argument order in both programs.','This is precisely why the skills genuinely transfer between the two.','A few advanced functions (QUERY, ARRAYFORMULA-as-default) differ, but the core formula layer is nearly identical.'],
      explain:'Core spreadsheet functions are effectively a shared language between Sheets and Excel — the real differences show up in automation (Apps Script vs VBA), data prep (Power Query), and a handful of platform-only tools like Goal Seek.', xp:26, coins:18
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w17', icon:'📊', name:'Dashboard Architect', tagline:'Turn Raw Data into Decisions',
  lesson:{
    title:'Building Dashboards That Tell a Story',
    prof:`A dashboard is a single screen that turns thousands of rows into decisions. It's built from three ingredients: <b>KPI scorecards</b> (one big number), <b>charts</b> (the shape of the story), and <b>summary tables</b> (QUERY / pivots). The magic is that every card is formula-driven — change the source data and every tile updates instantly. No copy-paste, no stale screenshots.`,
    points:[
      'A KPI card is just a formula: <code>=SUM(Sales)</code> for total revenue, <code>=AVERAGE(Orders)</code> for order value, <code>=MAX()</code> for the best day.',
      'Charts: select your data → Insert → Chart. <b>Line</b> for trends over time, <b>bar</b> for comparing categories, <b>pie</b> for parts of a whole.',
      'QUERY is the dashboard engine: <code>=QUERY(data,"SELECT A, SUM(B) GROUP BY A",1)</code> builds a live summary table.',
      'Conditional formatting turns a plain table into an alert system — paint anything below target red, above target green.',
      'Interactive dashboards add dropdowns (Data validation) so a viewer can slice the data themselves without touching formulas.'
    ],
    example:'A monthly sales dashboard: the top row holds three scorecards (Revenue, Orders, Avg Order Value), the middle holds a line chart of revenue by month, and the bottom holds a QUERY summary by region — every tile updating the moment a new row lands in the source data.',
    diagram:`<svg viewBox="0 0 640 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dashboard anatomy diagram">
      <text x="70" y="20" font-size="12" font-weight="700" fill="var(--ink)" text-anchor="middle">Source data</text>
      <rect x="10" y="30" width="120" height="130" rx="6" fill="var(--panel)" stroke="var(--grid-line-strong)"/>
      ${[0,1,2,3,4,5].map(r=>`<line x1="10" y1="${30+r*21.6}" x2="130" y2="${30+r*21.6}" stroke="var(--grid-line)"/>`).join('')}
      <line x1="70" y1="30" x2="70" y2="160" stroke="var(--grid-line)"/>
      <rect x="10" y="30" width="120" height="21.6" fill="color-mix(in srgb, var(--accent-green) 18%, transparent)"/>

      <path d="M136 60 C170 60 170 45 205 45" stroke="var(--accent-blue)" stroke-width="2" fill="none" marker-end="url(#db-arrow)"/>
      <path d="M136 95 C170 95 170 95 205 95" stroke="var(--accent-blue)" stroke-width="2" fill="none" marker-end="url(#db-arrow)"/>
      <path d="M136 130 C170 130 170 148 205 148" stroke="var(--accent-blue)" stroke-width="2" fill="none" marker-end="url(#db-arrow)"/>

      <text x="335" y="20" font-size="12" font-weight="700" fill="var(--ink)" text-anchor="middle">Dashboard tiles (live, formula-driven)</text>

      <rect x="210" y="30" width="120" height="34" rx="6" fill="color-mix(in srgb, var(--accent-green) 16%, transparent)" stroke="var(--accent-green)"/>
      <text x="270" y="45" font-size="9.5" font-weight="700" text-anchor="middle" fill="var(--ink)">KPI scorecard</text>
      <text x="270" y="58" font-size="12" font-weight="800" text-anchor="middle" fill="var(--accent-green)">=SUM(Sales)</text>

      <rect x="210" y="78" width="120" height="34" rx="6" fill="color-mix(in srgb, var(--accent-blue) 14%, transparent)" stroke="var(--accent-blue)"/>
      <text x="270" y="93" font-size="9.5" font-weight="700" text-anchor="middle" fill="var(--ink)">Chart</text>
      <polyline points="222,105 236,96 250,100 264,90 278,94 292,86 306,92" fill="none" stroke="var(--accent-blue)" stroke-width="2"/>

      <rect x="210" y="131" width="120" height="34" rx="6" fill="color-mix(in srgb, var(--accent-amber) 16%, transparent)" stroke="var(--accent-amber)"/>
      <text x="270" y="146" font-size="9.5" font-weight="700" text-anchor="middle" fill="var(--ink)">QUERY table</text>
      <text x="270" y="159" font-size="9.5" font-family="var(--font-mono)" text-anchor="middle" fill="var(--ink)">GROUP BY A</text>

      <path d="M336 47 L370 90" stroke="var(--grid-line-strong)" stroke-width="1.5" stroke-dasharray="3 3"/>
      <path d="M336 95 L370 100" stroke="var(--grid-line-strong)" stroke-width="1.5" stroke-dasharray="3 3"/>
      <path d="M336 148 L370 110" stroke="var(--grid-line-strong)" stroke-width="1.5" stroke-dasharray="3 3"/>

      <rect x="374" y="30" width="256" height="135" rx="8" fill="var(--panel)" stroke="var(--grid-line-strong)"/>
      <text x="502" y="20" font-size="12" font-weight="700" fill="var(--ink)" text-anchor="middle">Assembled dashboard screen</text>
      <rect x="384" y="40" width="76" height="30" rx="5" fill="color-mix(in srgb, var(--accent-green) 20%, transparent)"/>
      <text x="422" y="59" font-size="14" font-weight="800" text-anchor="middle" fill="var(--accent-green)">₹5.7L</text>
      <rect x="466" y="40" width="76" height="30" rx="5" fill="color-mix(in srgb, var(--accent-green) 20%, transparent)"/>
      <text x="504" y="59" font-size="14" font-weight="800" text-anchor="middle" fill="var(--accent-green)">128</text>
      <rect x="548" y="40" width="72" height="30" rx="5" fill="color-mix(in srgb, var(--accent-green) 20%, transparent)"/>
      <text x="584" y="59" font-size="14" font-weight="800" text-anchor="middle" fill="var(--accent-green)">₹4.4K</text>
      <rect x="384" y="78" width="236" height="46" rx="5" fill="color-mix(in srgb, var(--accent-blue) 10%, transparent)"/>
      <polyline points="392,112 412,100 432,106 452,88 472,96 492,80 512,90 532,78 552,92 572,84 592,98 612,90" fill="none" stroke="var(--accent-blue)" stroke-width="2.5"/>
      <rect x="384" y="130" width="236" height="28" rx="5" fill="color-mix(in srgb, var(--accent-amber) 12%, transparent)"/>
      <text x="502" y="148" font-size="9.5" font-family="var(--font-mono)" text-anchor="middle" fill="var(--ink)">North 1000 · South 550 · East 500</text>

      <defs><marker id="db-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="var(--accent-blue)"/></marker></defs>
    </svg>
    <div class="ld-caption">Source data feeds every tile through formulas — change a row, and the scorecard, chart and table all update together.</div>`
  },
  challenges:[
    { id:'w17c1', title:'Total Revenue Card', kicker:'KPI Scorecard — SUM', type:'formula',
      story:'You\'re building the top row of a sales dashboard. The first scorecard needs one big number: total revenue for the quarter.',
      task:'In B1, sum the sales figures stored in C2:C6.',
      grid:{ cols:6, rows:8, data:{C2:1200,C3:900,C4:1500,C5:800,C6:1350} },
      target:{ cell:'B1', value:5750, mustUse:['SUM'] },
      hints:['A scorecard is just a formula pointing at the source data.','You\'re adding the range C2:C6.','Try =SUM(C2:C6).'],
      explain:'=SUM(C2:C6) makes the scorecard live — when new sales rows land, the card updates itself. That\'s the whole point of a formula-driven dashboard.', xp:18, coins:10
    },
    { id:'w17c2', title:'Average Order Value', kicker:'KPI Scorecard — AVERAGE', type:'formula',
      story:'The second scorecard answers: "how much is the average order really worth?" It\'s a signal for pricing and promotions teams.',
      task:'In B1, calculate the average of the order amounts in B2:B6.',
      grid:{ cols:6, rows:8, data:{B2:250,B3:320,B4:180,B5:410,B6:290} },
      target:{ cell:'B1', value:290, mustUse:['AVERAGE'] },
      hints:['Average order value uses the AVERAGE function.','The range is B2:B6.','Try =AVERAGE(B2:B6).'],
      explain:'=AVERAGE(B2:B6) — a second live scorecard. Together with SUM these two cards tell the classic revenue story: how much, and at what average ticket size.', xp:18, coins:10
    },
    { id:'w17c3', title:'Which Chart Tells the Trend?', kicker:'Choosing the right chart', type:'mcq',
      story:'Your dashboard tracks monthly revenue across 12 months and needs to make the up-and-down trend obvious at a glance.',
      task:'Which chart type best shows a trend over time?',
      options:['Line chart','Pie chart of one month','Bar chart comparing unrelated categories','A merged cell with bold text'], answer:0,
      hints:['A trend over time needs a continuous sequence visualised as a path.','Pie charts show parts of a single whole, not movement over time.','Line charts connect points in chronological order, exposing ups and downs.'],
      explain:'Line charts are the default for time-series trends — the connected dots make rises, falls and seasonality instantly visible. Save pies for "share of total".', xp:12, coins:6
    },
    { id:'w17c4', title:'Live Summary Table', kicker:'QUERY for the dashboard', type:'formula',
      story:'Raw rows are fine for the database, useless for the meeting. The dashboard needs one tidy summary: total sales per region, updating live.',
      task:'In F1, QUERY A1:B6 to SELECT A, SUM(B) GROUP BY A (with 1 header row).',
      grid:{ cols:6, rows:8, data:{A1:'Region',B1:'Sales',A2:'North',B2:400,A3:'South',B3:250,A4:'North',B4:600,A5:'South',B5:300,A6:'East',B6:500} },
      target:{ cell:'F1', spillRows:[['Region','sum Sales'],['East',500],['North',1000],['South',550]], mustUse:['QUERY','GROUP BY'] },
      hints:['QUERY treats your range like a mini-database: SELECT picks columns, SUM() aggregates, GROUP BY collapses per region.','The letters inside the query are the column letters of the sheet: A is Region, B is Sales.','Try =QUERY(A1:B6,"SELECT A, SUM(B) GROUP BY A",1).'],
      explain:'This one formula IS the dashboard summary table — East ₹500, North ₹1000, South ₹550 (GROUP BY sorts by name) — and it rebuilds itself whenever the source rows change.', xp:26, coins:16
    },
    { id:'w17c5', title:'Auto-Alert on Targets', kicker:'Conditional formatting', type:'action',
      story:'Managers want winners to stand out instantly: any monthly figure over ₹1,00,000 should glow green on the dashboard, no manual painting.',
      task:'Select A1:A5, open Conditional formatting, and set a rule: value > 100000 → green fill.',
      grid:{ cols:6, rows:8, data:{A1:120000,A2:85000,A3:99000,A4:150000,A5:60000} },
      target:{ action:'condformat', range:'A1:A5', op:'>', value:100000, color:'green' },
      hints:['Format menu → Conditional formatting opens the rule builder.','Rule: "greater than" 100000, fill green.','Once applied, A1 and A4 turn green automatically.'],
      explain:'Conditional formatting is the dashboard\'s alarm system — the rule re-evaluates live, so a dip below target un-paints itself with zero maintenance.', xp:22, coins:14
    },
    { id:'w17c6', title:'Boss: Chart the Story', kicker:'Insert > Chart', type:'action', boss:true,
      story:'Final step: the dashboard is nothing without its centrepiece. Turn the monthly revenue data into a bar chart so the board can read the story at a glance.',
      task:'Select A1:B5, open Insert > Chart, and create a <b>Bar</b> chart from the selected range.',
      grid:{ cols:6, rows:8, data:{A1:'Month',B1:'Revenue',A2:'Jan',B2:120,A3:'Feb',B3:150,A4:'Mar',B4:135,A5:'Apr',B5:170} },
      target:{ action:'chart', type:'bar' },
      hints:['Select the whole table first — labels in column A, values in column B.','Toolbar → 📊 Chart opens the chart builder.','Pick "Bar chart" from the chart type menu.'],
      explain:'You just built the visual heart of a dashboard: a chart that re-renders whenever the data changes. Scorecards + QUERY summary + chart = a complete, live reporting screen.', xp:26, coins:16
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w18', icon:'🔁', name:'Pivot Mastery', tagline:'From Rows to Insights in One Click',
  lesson:{
    title:'Pivot Tables, Mastered',
    prof:`A pivot table summarises thousands of rows by dragging fields into <b>Rows</b>, optionally <b>Columns</b>, and <b>Values</b>. Each value field gets its own aggregation — <b>SUM</b> for totals, <b>COUNT</b> for tallies, <b>AVERAGE</b> for means, <b>MIN/MAX</b> for extremes — and you can stack several value fields at once (e.g. SUM of Sales AND AVERAGE of Sales, side by side). Group by more than one Row field for a multi-level breakdown, add a <b>Columns</b> field to turn the summary into a full cross-tab, and layer on any number of <b>filters</b> (checkbox-style, just like a normal column filter) to slice the source rows before grouping. If you can think "group by X, split by Y, aggregate Z, only where W", a pivot builds it in seconds — with live grand totals for both rows and columns.`,
    points:[
      '<b>Rows</b> = what you\'re grouping by. <b>Columns</b> (optional) = a second dimension that spreads groups sideways into a cross-tab. <b>Values</b> = the number(s) you\'re aggregating.',
      'Pick the aggregation that answers the question: SUM for totals, COUNT for how-many, AVERAGE for typical value, MIN/MAX for extremes — add several value fields to answer more than one question in the same pivot.',
      'Two Row fields = a multi-level pivot (e.g. Region then Product) — one line for every pair. Real Sheets and Excel can also show a subtotal per region. Add a Columns field on top and you get a true cross-tab: Region down the side, Channel across the top.',
      'Filters are checkbox lists exactly like a normal column filter — tick off which values stay before the pivot groups anything. Add more than one filter to slice on multiple conditions at once.',
      'Grand totals (bottom row, and a right-hand total column once you add a Columns field) are computed from the real underlying numbers, so AVERAGE/MIN/MAX stay accurate — never an "average of averages".',
      'In Google Sheets and here, a pivot is live: change a source value and the summary updates. <b>In Excel you must refresh it</b> (right-click → Refresh, or Data → Refresh All). A pivot that was never refreshed shows old numbers.'
    ],
    example:'5,000 order rows → Pivot with Rows: Region, Columns: Channel, Values: SUM of Sales, Filter: Status = Confirmed. Instantly: North/Online ₹6.1L, North/Store ₹4.1L, South/Online ₹5.2L… with a Grand Total column and row doing the arithmetic for you.',
    diagram:`<svg viewBox="0 0 640 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pivot table anatomy diagram">
      <text x="70" y="22" font-size="12" font-weight="700" fill="var(--ink)" text-anchor="middle">Raw data</text>
      <rect x="10" y="32" width="120" height="140" rx="6" fill="var(--panel)" stroke="var(--grid-line-strong)"/>
      ${[0,1,2,3,4,5].map(r=>`<line x1="10" y1="${32+r*23.3}" x2="130" y2="${32+r*23.3}" stroke="var(--grid-line)"/>`).join('')}
      <line x1="70" y1="32" x2="70" y2="172" stroke="var(--grid-line)"/>
      <rect x="10" y="32" width="120" height="23.3" fill="color-mix(in srgb, var(--accent-green) 18%, transparent)"/>
      <text x="40" y="48" font-size="10" fill="var(--ink)" text-anchor="middle" font-weight="700">Region</text>
      <text x="100" y="48" font-size="10" fill="var(--ink)" text-anchor="middle" font-weight="700">Sales</text>
      <text x="40" y="70" font-size="10" fill="var(--ink)" text-anchor="middle">North</text><text x="100" y="70" font-size="10" fill="var(--ink)" text-anchor="middle">300</text>
      <text x="40" y="93" font-size="10" fill="var(--ink)" text-anchor="middle">South</text><text x="100" y="93" font-size="10" fill="var(--ink)" text-anchor="middle">200</text>
      <text x="40" y="117" font-size="10" fill="var(--ink)" text-anchor="middle">North</text><text x="100" y="117" font-size="10" fill="var(--ink)" text-anchor="middle">700</text>
      <text x="40" y="140" font-size="10" fill="var(--ink)" text-anchor="middle">East</text><text x="100" y="140" font-size="10" fill="var(--ink)" text-anchor="middle">500</text>
      <text x="40" y="163" font-size="10" fill="var(--ink)" text-anchor="middle">South</text><text x="100" y="163" font-size="10" fill="var(--ink)" text-anchor="middle">350</text>

      <path d="M138 100 L188 100" stroke="var(--accent-blue)" stroke-width="2" marker-end="url(#pv-arrow)"/>

      <g font-size="10.5" font-weight="700" fill="#fff">
        <rect x="192" y="30" width="118" height="30" rx="6" fill="var(--accent-blue)"/>
        <text x="251" y="50" text-anchor="middle">Rows: Region</text>
        <rect x="192" y="66" width="118" height="30" rx="6" fill="var(--accent-purple)"/>
        <text x="251" y="86" text-anchor="middle">Columns (optional)</text>
        <rect x="192" y="102" width="118" height="30" rx="6" fill="var(--accent-green)"/>
        <text x="251" y="122" text-anchor="middle">Values: SUM(Sales)</text>
        <rect x="192" y="138" width="118" height="30" rx="6" fill="var(--accent-amber)"/>
        <text x="251" y="158" text-anchor="middle">Filters</text>
      </g>

      <path d="M314 100 L364 100" stroke="var(--accent-blue)" stroke-width="2" marker-end="url(#pv-arrow)"/>

      <text x="450" y="22" font-size="12" font-weight="700" fill="var(--ink)" text-anchor="middle">Pivot output</text>
      <rect x="368" y="32" width="164" height="106" rx="6" fill="var(--panel)" stroke="var(--grid-line-strong)"/>
      <rect x="368" y="32" width="164" height="26" fill="color-mix(in srgb, var(--accent-green) 18%, transparent)"/>
      <line x1="368" y1="58" x2="532" y2="58" stroke="var(--grid-line)"/>
      <line x1="368" y1="84" x2="532" y2="84" stroke="var(--grid-line)"/>
      <line x1="368" y1="110" x2="532" y2="110" stroke="var(--grid-line-strong)" stroke-width="1.5"/>
      <line x1="450" y1="32" x2="450" y2="138" stroke="var(--grid-line)"/>
      <text x="409" y="49" font-size="10" font-weight="700" text-anchor="middle" fill="var(--ink)">Region</text>
      <text x="491" y="49" font-size="10" font-weight="700" text-anchor="middle" fill="var(--ink)">Sum of Sales</text>
      <text x="409" y="75" font-size="10" text-anchor="middle" fill="var(--ink)">North</text><text x="491" y="75" font-size="10" text-anchor="middle" fill="var(--ink)">1000</text>
      <text x="409" y="101" font-size="10" text-anchor="middle" fill="var(--ink)">South</text><text x="491" y="101" font-size="10" text-anchor="middle" fill="var(--ink)">550</text>
      <rect x="368" y="110" width="164" height="28" fill="color-mix(in srgb, var(--accent-amber) 20%, transparent)"/>
      <text x="409" y="128" font-size="10" font-weight="700" text-anchor="middle" fill="var(--ink)">Grand Total</text>
      <text x="491" y="128" font-size="10" font-weight="700" text-anchor="middle" fill="var(--ink)">1550</text>

      <defs><marker id="pv-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="var(--accent-blue)"/></marker></defs>
    </svg>
    <div class="ld-caption">Drag fields into <b>Rows</b>, optional <b>Columns</b>, <b>Values</b> and <b>Filters</b> — the pivot builds the summary table automatically.</div>`
  },
  challenges:[
    { id:'w18c1', title:'Total by Region', kicker:'Pivot — SUM', type:'action',
      story:'First pass: managers want total sales per region from the raw order log. A pivot does this in one click.',
      task:'Build a Pivot table grouping by Region (col A) and summing Sales (col B).',
      grid:{ cols:6, rows:8, data:{A1:'Region',B1:'Sales',A2:'North',B2:400,A3:'South',B3:250,A4:'North',B4:600,A5:'South',B5:300,A6:'East',B6:500} },
      target:{ action:'pivot', groupCol:'A', valueCol:'B', agg:'sum' },
      hints:['Toolbar → ▦ Pivot opens the pivot builder.','Group by column A, sum values from column B.','Leave the aggregation on SUM.'],
      explain:'SUM groups each region and adds its sales — North 1000, South 550, East 500. This is the single most-used pivot in business reporting.', xp:24, coins:14
    },
    { id:'w18c2', title:'Count the Orders', kicker:'Pivot — COUNT', type:'action',
      story:'Same region data, but this time the question is "how many orders did each region place?", not "how much money?".',
      task:'Build a Pivot table grouping by Region (col A) and counting the orders in col B.',
      grid:{ cols:6, rows:8, data:{A1:'Region',B1:'Order',A2:'North',B2:1,A3:'South',B3:1,A4:'North',B4:1,A5:'South',B5:1,A6:'East',B6:1} },
      target:{ action:'pivot', groupCol:'A', valueCol:'B', agg:'count' },
      hints:['A tally needs COUNT, not SUM.','Keep Group by = A, Values = B, and switch the aggregation to COUNT.','North should show 2, South 2, East 1.'],
      explain:'COUNT counts rows per group instead of adding values — perfect for order volumes, ticket counts, or "how many customers per region".', xp:24, coins:14
    },
    { id:'w18c3', title:'Average by Category', kicker:'Pivot — AVERAGE', type:'action',
      story:'Marketing wants the average order value per product category — is Furniture bringing in bigger baskets than Toys?',
      task:'Build a Pivot table grouping by Category (col A) and taking the AVERAGE of col B.',
      grid:{ cols:6, rows:8, data:{A1:'Category',B1:'Amount',A2:'Furniture',B2:500,A3:'Toys',B3:120,A4:'Furniture',B4:700,A5:'Toys',B5:80,A6:'Toys',B6:160} },
      target:{ action:'pivot', groupCol:'A', valueCol:'B', agg:'avg' },
      hints:['Average order value needs the AVERAGE aggregation.','Group by A, values from B, aggregation = AVERAGE.','Furniture should average 600; Toys average 120.'],
      explain:'AVERAGE divides each group\'s total by its row count — Furniture (500+700)/2 = 600 vs Toys (120+80+160)/3 = 120. Instant basket-size comparison.', xp:26, coins:16
    },
    { id:'w18c4', title:'Peak Budget by Department', kicker:'Pivot — MAX', type:'action',
      story:'Finance needs to know the single largest budget line in each department — not the total, the peak.',
      task:'Build a Pivot table grouping by Department (col A) and finding the MAX of col B.',
      grid:{ cols:6, rows:8, data:{A1:'Dept',B1:'Budget',A2:'IT',B2:450,A3:'Sales',B3:300,A4:'IT',B4:900,A5:'Sales',B5:150,A6:'Sales',B6:420} },
      target:{ action:'pivot', groupCol:'A', valueCol:'B', agg:'max' },
      hints:['You want the biggest single value per group — that\'s MAX.','Group by A, values from B, aggregation = MAX.','IT should show 900; Sales should show 420.'],
      explain:'MAX (and its twin MIN) answers extreme-value questions per group — the biggest budget line, the hottest day, the longest call — without scanning rows manually.', xp:26, coins:16
    },
    { id:'w18c5', title:'Two-Level Breakdown', kicker:'Pivot — multiple rows', type:'action',
      story:'Region totals aren\'t enough — leadership wants a two-level breakdown: total sales by Region, then by Product within each region.',
      task:'Build a Pivot table grouping by Region (col A) AND Product (col B), summing Sales (col C).',
      grid:{ cols:6, rows:8, data:{A1:'Region',B1:'Product',C1:'Sales',A2:'North',B2:'Widget',C2:300,A3:'North',B3:'Gadget',C3:400,A4:'South',B4:'Widget',C4:200,A5:'South',B5:'Gadget',C5:500,A6:'North',B6:'Gadget',C6:150} },
      target:{ action:'pivot', groupCols:['A','B'], valueCol:'C', agg:'sum' },
      hints:['This pivot needs TWO group fields.','Set the first group to A (Region) and the second to B (Product).','Sum values from column C.'],
      explain:'A multi-level pivot groups by the first field, then sub-groups by the second — North/Widget 300, North/Gadget 550, South/Widget 200, South/Gadget 500. Real Sheets and Excel can add a subtotal line for each region too.', xp:30, coins:18
    },
    { id:'w18c6', title:'Confirmed Only', kicker:'Pivot — filter', type:'action',
      story:'The raw log mixes Confirmed and Cancelled orders. Management wants a summary of only the Confirmed ones — slice before you group.',
      task:'Build a Pivot table grouping by Region (col A), summing Sales (col C), filtered to rows where Status (col B) = "Confirmed".',
      grid:{ cols:6, rows:8, data:{A1:'Region',B1:'Status',C1:'Sales',A2:'North',B2:'Confirmed',C2:400,A3:'North',B3:'Cancelled',C3:600,A4:'South',B4:'Confirmed',C4:300,A5:'South',B5:'Confirmed',C5:250} },
      target:{ action:'pivot', groupCol:'A', valueCol:'C', agg:'sum', filter:{col:'B', op:'=', val:'Confirmed'} },
      hints:['Add a filter on column B with the value "Confirmed".','The filter removes Cancelled rows BEFORE they reach the grouping step.','North should total 400, South 550.'],
      explain:'Pivot filters run before aggregation, so Cancelled rows never pollute the totals — North 400, South 550. This is how live dashboards stay trustworthy.', xp:32, coins:20
    },
    { id:'w18c7', title:'Boss: The Full Pipeline', kicker:'Master pivot', type:'action', boss:true,
      story:'The final gauntlet: a two-level pivot, summed, sliced by channel — the exact combination used in real weekly sales reviews.',
      task:'Build a Pivot table grouping by Region (col A) AND Product (col B), summing Sales (col D), filtered to rows where Channel (col C) = "Online".',
      grid:{ cols:6, rows:8, data:{A1:'Region',B1:'Product',C1:'Channel',D1:'Sales',A2:'North',B2:'Widget',C2:'Online',D2:300,A3:'North',B3:'Widget',C3:'Store',D3:700,A4:'South',B4:'Gadget',C4:'Online',D4:500,A5:'South',B5:'Widget',C5:'Online',D5:200,A6:'North',B6:'Gadget',C6:'Online',D6:150} },
      target:{ action:'pivot', groupCols:['A','B'], valueCol:'D', agg:'sum', filter:{col:'C', op:'=', val:'Online'} },
      hints:['Stack the pieces: two group fields (A and B), one value field (D), one filter (C = Online).','The Store row must be excluded before grouping.','Expected: North/Widget 300, North/Gadget 150, South/Gadget 500, South/Widget 200.'],
      explain:'Rows × Values × Filter — the complete pivot toolkit in one shot. When you can build this on demand, you\'re reading raw logs like a reporting pro.', xp:40, coins:26
    },
    { id:'w18c8', title:'Legend: The Cross-Tab', kicker:'Pivot — Rows × Columns', type:'action', boss:true,
      story:'The regional director wants ONE table that shows every region down the side and every channel across the top, with sales inside — a true cross-tab, not a stacked list.',
      task:'Build a Pivot table with Rows: Region (col A), Columns: Channel (col C), Values: SUM of Sales (col D).',
      grid:{ cols:6, rows:8, data:{A1:'Region',B1:'Product',C1:'Channel',D1:'Sales',A2:'North',B2:'Widget',C2:'Online',D2:300,A3:'North',B3:'Widget',C3:'Store',D3:700,A4:'South',B4:'Gadget',C4:'Online',D4:500,A5:'South',B5:'Widget',C5:'Store',D5:200,A6:'North',B6:'Gadget',C6:'Online',D6:150} },
      target:{ action:'pivot', groupCol:'A', colCols:['C'], valueCol:'D', agg:'sum' },
      hints:['This is the one pivot skill you haven\'t used yet: the Columns field.','Rows = A (Region). Columns = C (Channel). Values = D (Sales), aggregation SUM.','You should see North/Online, North/Store, South/Online, South/Store laid out as a grid, with a Grand Total column and row.'],
      explain:'Adding a Columns field turns a flat list into a real cross-tab — the same summary a PIVOT() formula or a business-intelligence tool would produce. Rows × Columns × Values is the complete mental model behind every pivot table you\'ll ever build, in Sheets, Excel, or anywhere else.', xp:45, coins:30
    }
  ]
}

];

/* Flat list of every challenge in play order, with world index attached */
const ALL_CHALLENGES = [];
WORLDS.forEach((w, wi)=>{
  w.challenges.forEach((c,ci)=>{
    ALL_CHALLENGES.push(Object.assign({worldId:w.id, worldIndex:wi, indexInWorld:ci}, c));
  });
});

/* ==========================================================
   ACHIEVEMENTS — 100+ badges. Some are handcrafted milestones,
   the rest are auto-generated per world/function so every
   concept has its own trophy (per the "100+ achievements" brief).
   ========================================================== */
const HANDCRAFTED_ACHIEVEMENTS = [
  {id:'first_formula', icon:'🧮', name:'First Formula', desc:'Wrote your very first formula.'},
  {id:'first_sum', icon:'➕', name:'First SUM', desc:'Summed a range for the first time.'},
  {id:'first_if', icon:'🔀', name:'First IF', desc:'Made your first decision formula.'},
  {id:'sheets_beginner', icon:'🌱', name:'Spreadsheet Beginner', desc:'Finished World 1.'},
  {id:'formula_explorer', icon:'🧭', name:'Formula Explorer', desc:'Completed 10 formula challenges.'},
  {id:'countif_hunter', icon:'🎯', name:'COUNTIF Hunter', desc:'Mastered COUNTIF.'},
  {id:'sumifs_master', icon:'🏆', name:'SUMIFS Master', desc:'Beat the SUMIFS boss battle.'},
  {id:'query_wizard', icon:'🧙', name:'Query Wizard', desc:'Wrote a working QUERY formula.'},
  {id:'regex_apprentice', icon:'🥋', name:'Regex Apprentice', desc:'Matched your first pattern.'},
  {id:'grandmaster', icon:'👑', name:'Spreadsheet Grandmaster', desc:'Completed every world.'},
  {id:'no_hints', icon:'💡', name:'No Hints Needed', desc:'Solved a challenge with zero hints.'},
  {id:'perfect_world', icon:'✨', name:'Flawless World', desc:'Cleared a whole world without a single wrong answer.'},
  {id:'streak_3', icon:'🔥', name:'3-Day Streak', desc:'Practiced 3 days in a row.'},
  {id:'streak_7', icon:'🔥', name:'Week-Long Streak', desc:'Practiced 7 days in a row.'},
  {id:'boss_slayer', icon:'⚔', name:'Boss Slayer', desc:'Defeated your first boss battle.'},
  {id:'coin_collector', icon:'💰', name:'Coin Collector', desc:'Earned 200 coins.'},
  {id:'rich', icon:'💰', name:'Spreadsheet Tycoon', desc:'Earned 1000 coins.'},
  {id:'level5', icon:'⭐', name:'Level 5', desc:'Reached player level 5.'},
  {id:'level10', icon:'🌟', name:'Level 10', desc:'Reached player level 10.'},
  {id:'exam_pass', icon:'🎓', name:'Certified', desc:'Passed the final certification exam.'},
  {id:'early_bird', icon:'🌅', name:'Early Bird', desc:'Completed your very first challenge.'},
  {id:'comeback', icon:'↩', name:'The Comeback', desc:'Beat a challenge after getting it wrong first.'},
  {id:'sandbox_visit', icon:'🧪', name:'Into the Sandbox', desc:'Opened Sandbox Mode.'},
  {id:'exam_attempt', icon:'📝', name:'Exam Taker', desc:'Attempted the certification exam.'},
  {id:'dark_mode', icon:'🌙', name:'Night Owl', desc:'Switched on dark mode.'},
  {id:'dashboard_architect', icon:'📊', name:'Dashboard Architect', desc:'Built the dashboard chart boss battle.'},
  {id:'pivot_master', icon:'🔁', name:'Pivot Master', desc:'Mastered the full pivot pipeline.'},
];
// One completion badge per world, so clearing each world is its own trophy.
WORLDS.forEach((w,i)=> HANDCRAFTED_ACHIEVEMENTS.push({
  id:'world_complete_'+w.id, icon:w.icon, name:'World '+(i+1)+' Cleared: '+w.name, desc:'Completed every challenge in '+w.name+'.'
}));
// Auto-generate one achievement per challenge for full concept coverage (100+)
const AUTO_ACHIEVEMENTS = ALL_CHALLENGES.map(c=>({
  id:'ch_'+c.id, icon: c.boss ? '🛡' : '🏅', name:(c.boss?'Boss: ':'')+c.kicker, desc:'Completed "'+c.title+'".'
}));
const ACHIEVEMENTS = HANDCRAFTED_ACHIEVEMENTS.concat(AUTO_ACHIEVEMENTS);

/* ==========================================================
   EXCEL NOTES — the lessons use Google Sheets menus and functions.
   These say how the same thing works in Excel: one note per world, and
   one per challenge whose function Excel writes in another way.
   ========================================================== */
const EXCEL_NOTES = {
  w1: 'Cells, rows, columns and the formula bar are the same. Excel saves an <b>.xlsx</b> file; press <b>Ctrl+S</b>. Excel for the web is free with a Microsoft account.',
  w2: 'All four functions are the same. <b>Alt+=</b> writes a SUM for the numbers above or beside the cell.',
  w2b: 'Sort and filter are on the <b>Data</b> tab, charts on the <b>Insert</b> tab. Excel stores the file on your computer or in OneDrive; Share needs OneDrive or SharePoint.',
  w3: 'Dollar signs work the same way. Press <b>F4</b> while the cursor is on a reference to go through $A$1, A$1, $A1 and A1.',
  w4: 'The same errors, and two more signs to know: <b>#SPILL!</b> means other data is in the way of a long result, and <b>####</b> only means that the column is too narrow.',
  w5: 'Conditional formatting: <b>Home → Conditional Formatting</b>. Cell references to other sheets are the same. UNIQUE needs Excel 2021 or Microsoft 365.',
  w6: 'Dropdown: <b>Data → Data Validation → List</b>. Find and replace: <b>Ctrl+H</b>. Protect: <b>Review → Protect Sheet</b>; every cell is locked by default, so first unlock the ones people may edit (Format Cells → Protection). PivotTable: <b>Insert → PivotTable</b>.',
  w7: 'IF, AND, OR and NOT are the same.',
  w8: 'COUNTIF, SUMIF, AVERAGEIF, COUNTIFS and SUMIFS are the same. These are asked in many analyst interviews.',
  w9: 'VLOOKUP and HLOOKUP work in every Excel. XLOOKUP needs Excel 2021 or Microsoft 365, TEXTJOIN needs Excel 2019 or newer. SPLIT does not exist: use <b>Data → Text to Columns</b>, or TEXTSPLIT in Microsoft 365.',
  w10: 'All five functions are the same.',
  w11: 'QUERY, COUNTUNIQUE and IMPORTRANGE exist only in Google Sheets. Excel people use a PivotTable or SUMIFS for the summary, and <b>Data → Get Data</b> (Power Query) to read another file. MAXIFS and MINIFS need Excel 2019 or newer, FILTER needs Excel 2021 or Microsoft 365.',
  w12: 'Microsoft 365 has REGEXTEST, REGEXEXTRACT and REGEXREPLACE. Older versions have no regex: use LEFT, MID, FIND, or Power Query.',
  w13: 'The same functions. DATEDIF works in Excel, but Excel does not suggest it while you type, so write it in full.',
  w14: 'INDEX and MATCH are the same and work in every version. SORT needs Excel 2021 or Microsoft 365.',
  w15: 'Named ranges: <b>Formulas → Name Manager</b>. ARRAYFORMULA is not needed, because new versions of Excel spill by themselves. Automation is VBA or Office Scripts instead of Apps Script.',
  w16: 'This whole world is about Excel. Practise it with the Excel view: use the ⇄ button at the top.',
  w17: 'There is no QUERY in Excel. Dashboards there are built from PivotTables, PivotCharts and <b>slicers</b> (Insert → Slicer), which are buttons that filter several charts at once.',
  w18: '<b>Insert → PivotTable</b>, then drag the fields into Rows, Columns, Values and Filters. Change SUM to COUNT or AVERAGE with right-click → <b>Summarize Values By</b>. Remember to refresh after the data changes.'
};
const EXCEL_CHALLENGE_NOTES = {
  w9c5: 'Excel writes <code>=TEXTSPLIT(A1,", ")</code> (Microsoft 365). That is also accepted here.',
  w11c3: 'Excel writes <code>=COUNTA(UNIQUE(A1:A6))</code>. That is also accepted here.',
  w11c4: 'Excel takes one condition, so multiply them: <code>=FILTER(A1:C5,(B1:B5="North")*(C1:C5&gt;500))</code>. That is also accepted here.',
  w11c5: 'QUERY is only in Google Sheets. In Excel, FILTER gives the same rows.',
  w11c6: 'QUERY is only in Google Sheets. In Excel, use a PivotTable or <code>=SUMIFS(C2:C4,B2:B4,"North")</code> for each region.',
  w11c6i: 'IMPORTRANGE is only in Google Sheets. In Excel: <b>Data → Get Data → From File</b>.',
  w12c1: 'Excel (Microsoft 365) writes <code>REGEXTEST</code> instead of REGEXMATCH. That is also accepted here.',
  w12c3: 'Excel (Microsoft 365) writes <code>REGEXTEST</code> instead of REGEXMATCH. That is also accepted here.',
  w12c5: 'Excel (Microsoft 365) writes <code>REGEXTEST</code> instead of REGEXMATCH. That is also accepted here.',
  w14c5: 'Excel uses -1 for descending: <code>=SORT(A1:B4,2,-1)</code>. That is also accepted here.',
  w17c4: 'QUERY is only in Google Sheets. In Excel this table is a PivotTable, or <code>=SUMIFS(B2:B6,A2:A6,"North")</code> for each region.'
};
/* The Excel way to write a function that a challenge asks for. */
const SAME_AS = { SPLIT:['TEXTSPLIT'], REGEXMATCH:['REGEXTEST'], COUNTUNIQUE:['COUNTA(UNIQUE('] };

/** The full formula from the hints: "Try =SUM(A1:A5) in B1." gives "=SUM(A1:A5)". */
function solutionOf(ch){
  if(ch.type!=='formula') return null;
  for(const hint of (ch.hints||[]).slice().reverse()){
    const start=hint.search(/=[A-Z$(]/);
    if(start===-1) continue;
    const rest=hint.slice(start);
    if(!rest.includes('(')) return rest.match(/^\S+/)[0].replace(/\.$/,'');
    let depth=0, quoted=false;
    for(let i=0;i<rest.length;i++){
      if(rest[i]==='"') quoted=!quoted;
      else if(!quoted && rest[i]==='(') depth++;
      else if(!quoted && rest[i]===')' && --depth===0) return rest.slice(0,i+1);
    }
  }
  return null;
}
