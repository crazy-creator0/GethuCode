/* ==========================================================
   The lessons and challenges of the Excel page.

   A world has one lesson and its challenges.
   Lesson: { title, prof, words, points, sheet, example, mistakes, recap, diagram? }
     words    [word, what it means]
     sheet    { rows, notes } a small table; engine.js works out its formulas,
              so the numbers on the page are always what the formula gives
     mistakes [what goes wrong, how to repair it]
   Challenge: { id, title, kicker, story, task, type, grid, target, hints, explain, xp, coins, boss? }
     A question has options, answer, and why: one line for every option.
     The last hint of a formula challenge has the full formula (see solutionOf).
   The ids are saved in the learner's browser, so they must not change.
   ========================================================== */

const WORLDS = [

// ---------------------------------------------------------
{
  id:'w1', icon:'🧭', name:'Sheets Basics', tagline:'Cells, rows and columns',
  lesson:{
    title:`Find your way in the grid`,
    prof:`Kavi has a small stationery shop. Until last week every sale went into a paper notebook, and adding up one month took a whole evening. A spreadsheet does that in a second, but first you have to know <b>where</b> things go. The page is a grid of boxes. Each box has an address made of a letter and a number, like <b>B4</b>: go to column B, then down to row 4.`,
    words:[
      [`Cell`, `One box. It holds one thing: a word, a number, a date or a formula.`],
      [`Column`, `Cells below each other. Columns have letters: A, B, C.`],
      [`Row`, `Cells next to each other. Rows have numbers: 1, 2, 3. In a data table, one row is one record, for example one sale.`],
      [`Formula bar`, `The long box above the grid. It shows what is really stored in the selected cell.`]
    ],
    points:[
      `Tap a cell and type. <b>Enter</b> saves and goes down, <b>Tab</b> saves and goes right. <b>Esc</b> throws away what you were typing.`,
      `Put the headings in row 1 and one record in each row below. Sorting, filters, pivot tables and Python all expect this shape.`,
      `One column, one kind of data. A price column has prices only, never "40 rupees" in one cell and 40 in the next.`,
      `The grid shows a <b>result</b>, the formula bar shows the <b>content</b>. A cell can show 440 while it contains a calculation.`,
      `Google Sheets is free in the browser (sheets.google.com) and saves by itself. Everything in this world works the same way in Excel.`
    ],
    sheet:{ rows:[['Item','Price','Sold'],['Pen',10,24],['Notebook',45,8],['Eraser',5,30]],
      notes:[`Row 1 has the headings. Rows 2 to 4 are three items, one per row.`, `The price of a notebook is in <b>B3</b>: column B, row 3.`, `How many erasers were sold? Look in <b>C4</b>: 30.`] },
    example:`A hospital keeps patients in the same shape: column A has the name, column B the age, column C the visit date. The person in row 57 is one patient, from A57 to C57.`,
    mistakes:[
      [`Leaving empty rows inside the table to make it look nicer.`, `Tools such as sort and filter stop at an empty row. Use colour or borders instead.`],
      [`Writing "10 rs" in a price cell.`, `That is text, so it can't be added. Type 10 and use the ₹ format button.`]
    ],
    recap:`An address is column letter first, then row number. Headings go in row 1, one record per row, one kind of data per column.`
  },
  challenges:[
    { id:'w1c1', title:`Which box?`, kicker:'Orientation', type:'mcq',
      story:`Kavi calls from the shop: "The electricity bill is in column C, row 4. Can you check it?"`,
      task:`Which cell do you open?`,
      options:['C4','4C','D3','C:4'], answer:0,
      why:[``, `The parts are right, but the letter comes first.`, `That is one column too far right and one row too high.`, `A colon joins two cells to a range, such as C4:C9. One cell has no colon.`],
      hints:[`A cell address has two parts: a letter and a number.`,`The letter is the column. It is written first.`,`Column C and row 4 together give C4.`],
      explain:`Letter first, number second: C4. You will use these addresses in every formula, so it is worth reading them without thinking.`, xp:10, coins:5
    },
    { id:'w1c2', title:`The first sale`, kicker:'Data entry', type:'value',
      story:`The new sheet is empty. Kavi's first line is the amount in the cash box this morning.`,
      task:`Type <b>Cash box</b> in A1 and <b>2500</b> in B1.`,
      grid:{ cols:6, rows:8, data:{} },
      target:{ cells:{A1:'Cash box', B1:2500} },
      hints:[`Tap A1 once. A coloured frame shows that it is selected.`,`Type the words and press Tab. That saves them and takes you to B1.`,`Type 2500 without a rupee sign and press Enter.`],
      explain:`A label on the left and its number on the right. The number is stored as a plain 2500, so a formula can use it later.`, xp:10, coins:5
    },
    { id:'w1c3', title:`Make the heading stand out`, kicker:'Formatting', type:'format',
      story:`The sheet will soon have hundreds of rows. A bold heading helps the eye to find the top.`,
      task:`Make the text in A1 <b>bold</b> with the toolbar.`,
      grid:{ cols:6, rows:8, data:{A1:'Item', B1:'Price', A2:'Pen', B2:10} },
      target:{ cell:'A1', format:{bold:true} },
      hints:[`Formatting works on the selected cell, so select A1 first.`,`Look for the button with a thick B.`,`Ctrl+B does the same on a keyboard. Press it once; a second time switches it off.`],
      explain:`Bold changes how the cell <b>looks</b>, not what it <b>contains</b>. Look at the formula bar: it still says Item. That difference matters for every format, also for ₹ and %.`, xp:10, coins:5
    },
    { id:'w1c3b', title:`What is really in there?`, kicker:'Formula bar', type:'mcq',
      story:`Cell D9 shows 440. Kavi wants to know whether somebody typed 440 or the sheet calculated it.`,
      task:`Where do you look?`,
      options:['At the sheet tab','In the formula bar','At the colour of the cell','At the row number'], answer:1,
      why:[`The tab only shows the name of the sheet.`, ``, `Typed and calculated numbers look the same in the grid.`, `The row number says where the cell is, not what is inside.`],
      hints:[`The grid itself shows only the result.`,`Select the cell, then look above the column letters.`,`If the long box above the grid starts with =, the number was calculated.`],
      explain:`Select the cell and read the formula bar. <code>=SUM(D2:D8)</code> means calculated, a plain 440 means typed. Analysts do this first when a number looks wrong.`, xp:10, coins:5
    },
    { id:'w1c4', title:`Boss: a table from zero`, kicker:'Boss Battle', type:'value', boss:true,
      story:`Kavi hires Meena for the evening shift and needs a list of who works when.`,
      task:`Type the headings <b>Name</b> in A1 and <b>Shift</b> in B1. Below them, type <b>Meena</b> in A2 and <b>Evening</b> in B2.`,
      grid:{ cols:6, rows:8, data:{} },
      target:{ cells:{A1:'Name', B1:'Shift', A2:'Meena', B2:'Evening'} },
      hints:[`Headings go in row 1, the first person goes in row 2.`,`Tab moves right, Enter moves down.`,`At the end A1 has Name, B1 has Shift, A2 has Meena and B2 has Evening.`],
      explain:`This is a proper data table: headings on top, one person per row. When ten more people join, the shape stays the same and only grows downwards.`, xp:20, coins:15
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w2', icon:'➕', name:'Basic Formulas', tagline:'Let the sheet do the counting',
  lesson:{
    title:`Your first formulas`,
    prof:`Kavi types five sales and then takes out a calculator to add them. Stop! The sheet can do that, and it will do it again by itself when a number changes. A formula starts with an <b>equals sign</b>. It tells the sheet: work this out, don't just write it down.`,
    words:[
      [`Formula`, `A calculation in a cell. It always starts with =.`],
      [`Function`, `A ready-made calculation with a name, such as SUM.`],
      [`Range`, `A block of cells, written as first:last. A1:A5 means A1, A2, A3, A4 and A5.`],
      [`Argument`, `What you give to a function between its brackets. Commas separate them: IF gets three.`]
    ],
    points:[
      `<code>=SUM(A1:A5)</code> adds everything in the range.`,
      `<code>=AVERAGE(A1:A5)</code> adds everything and divides by how many <b>numbers</b> there are. Empty cells don't count.`,
      `<code>=MAX(A1:A5)</code> gives the largest number, <code>=MIN(A1:A5)</code> the smallest.`,
      `<code>=IF(A1&gt;500,"Big","Small")</code> asks a question. The second part is the answer for yes, the third part the answer for no.`,
      `Text inside a formula needs double quotes: <code>"Big"</code>. Numbers and cell addresses have none.`,
      `Functions go inside each other. The sheet works out the inner one first.`
    ],
    sheet:{ rows:[['Day','Sales'],['Mon',620],['Tue',480],['Wed',910],['Total','=SUM(B2:B4)'],['Average','=AVERAGE(B2:B4)'],['Best day','=MAX(B2:B4)'],['Target met?','=IF(B5>=2000,"Yes","No")']],
      notes:[`620 + 480 + 910 = 2010.`, `2010 divided by 3 days is 670.`, `Wednesday was the best day.`, `B5 is 2010. That is at least 2000, so IF answers with its second part.`] },
    example:`A teacher has 40 marks in B2:B41. <code>=AVERAGE(B2:B41)</code> gives the class average, and when one mark is corrected, the average corrects itself too.`,
    mistakes:[
      [`Forgetting the = sign. The cell shows the words SUM(A1:A5).`, `Put = in front.`],
      [`Adding cells one by one: =A1+A2+A3+A4+A5.`, `It works, but when a row is inserted in the middle, the new cell is left out. A range includes it.`],
      [`Writing =IF(A1>500,Big,Small).`, `Without quotes the sheet looks for something named Big and shows #NAME?.`]
    ],
    recap:`= starts a formula, a colon makes a range, commas separate the parts, and text needs double quotes.`
  },
  challenges:[
    { id:'w2c1', title:`Five days of sales`, kicker:'SUM', type:'formula',
      story:`Monday to Friday are in column A. Kavi wants one number for the week.`,
      task:`In B1, add up A1:A5.`,
      grid:{ cols:6, rows:8, data:{A1:620,A2:480,A3:910,A4:350,A5:740} },
      target:{ cell:'B1', value:3100, mustUse:['SUM'] },
      hints:[`One function adds a whole range.`,`Its name is SUM, and the range goes between the brackets.`,`Try =SUM(A1:A5) in B1.`],
      explain:`SUM adds the five cells: 3100. Change Tuesday's number and the total changes at once. Insert a row in the middle and the range grows with it.`, xp:15, coins:8
    },
    { id:'w2c2', title:`A normal day`, kicker:'AVERAGE', type:'formula',
      story:`"How much do I sell on a normal day?" asks Kavi. The total doesn't answer that.`,
      task:`In B1, work out the average of A1:A5.`,
      grid:{ cols:6, rows:8, data:{A1:62,A2:48,A3:91,A4:35,A5:77} },
      target:{ cell:'B1', value:62.6, mustUse:['AVERAGE'] },
      hints:[`Total divided by how many: that is an average.`,`The function has the same name in English: AVERAGE.`,`Try =AVERAGE(A1:A5).`],
      explain:`313 divided by 5 is 62.6. Be careful with one very big or very small day: it pulls the average away from a normal day. The statistics chapter shows what to do then.`, xp:15, coins:8
    },
    { id:'w2c3', title:`The best hour`, kicker:'MAX', type:'formula',
      story:`Column A has the number of customers in each hour. Meena should help in the busiest one.`,
      task:`In B1, find the largest number in A1:A6.`,
      grid:{ cols:6, rows:8, data:{A1:12,A2:19,A3:7,A4:31,A5:24,A6:15} },
      target:{ cell:'B1', value:31, mustUse:['MAX'] },
      hints:[`You need the maximum.`,`The function is the first three letters of that word.`,`Try =MAX(A1:A6).`],
      explain:`MAX looks at all six numbers and gives 31. It tells you how much, not when. Finding the hour that belongs to it is a job for MATCH, in a later world.`, xp:15, coins:8
    },
    { id:'w2c4', title:`Free delivery?`, kicker:'IF', type:'formula',
      story:`Orders above ₹500 are delivered free. Kavi wants the sheet to say which ones.`,
      task:`In B1, show <b>Free</b> if A1 is more than 500, otherwise <b>Pay</b>.`,
      grid:{ cols:6, rows:8, data:{A1:640} },
      target:{ cell:'B1', value:'Free', mustUse:['IF'] },
      hints:[`IF has three parts: the question, the answer for yes, the answer for no.`,`The question is A1>500. The two answers are text, so they need quotes.`,`Try =IF(A1>500,"Free","Pay").`],
      explain:`640 is more than 500, so the second part, Free, is shown. Exactly 500 would give Pay, because > means more than. Use >= when 500 should count too.`, xp:18, coins:10
    },
    { id:'w2c4b', title:`Why is there no result?`, kicker:'Formula basics', type:'mcq',
      story:`Meena typed SUM(A1:A5) and pressed Enter. The cell shows exactly those letters.`,
      task:`What is missing?`,
      options:['Quotes around the range','The = at the start','A space after SUM','A second range'], answer:1,
      why:[`Quotes would turn the range into plain text.`, ``, `Spaces don't matter here.`, `SUM is happy with one range.`],
      hints:[`The sheet thinks that Meena wrote a note.`,`One sign turns a note into a calculation.`,`It is the first character of every formula you have seen so far.`],
      explain:`Without = everything is text. With it, the sheet calculates: <code>=SUM(A1:A5)</code>.`, xp:10, coins:5
    },
    { id:'w2c5', title:`Boss: did we reach the target?`, kicker:'Boss Battle', type:'formula', boss:true,
      story:`The weekly target is ₹3000. Kavi wants one cell that checks the five days and says it in a word.`,
      task:`In B1, show <b>Reached</b> if the sum of A1:A5 is more than 3000, otherwise <b>Missed</b>. Use one formula.`,
      grid:{ cols:6, rows:8, data:{A1:620,A2:480,A3:910,A4:350,A5:740} },
      target:{ cell:'B1', value:'Reached', mustUse:['IF','SUM'] },
      hints:[`Start with IF. Its question is about a sum, not about one cell.`,`A function can stand where a number would stand: SUM(A1:A5)>3000 is the question.`,`Try =IF(SUM(A1:A5)>3000,"Reached","Missed").`],
      explain:`The inner SUM runs first and gives 3100. Then IF asks: is 3100 more than 3000? Yes. Putting one function into another is called nesting.`, xp:22, coins:14
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w2b', icon:'🖱', name:'Sheets Toolbox', tagline:'Sort, filter, chart and share',
  lesson:{
    title:`Answers without a formula`,
    prof:`A customer asks: "Which is your cheapest notebook?" Kavi has 200 items and no time for formulas. Two taps are enough: filter the list to notebooks, sort it by price. Many questions at work are answered with the menus, and a good analyst knows when a formula is not needed.`,
    words:[
      [`Sort`, `Put the rows in order. The whole row moves, so a name stays with its number.`],
      [`Filter`, `Show only the rows that fit. The others are hidden, not deleted.`],
      [`Ascending`, `Small to large, or A to Z. The opposite is descending.`],
      [`Access`, `What another person may do with your sheet: only look, comment, or change it.`]
    ],
    points:[
      `<b>Data → Sort range</b> puts the selected rows in order. Select the <b>whole table</b>, not only one column, so that the rows stay together.`,
      `<b>Data → Create a filter</b> puts a small arrow on every heading. Tap one and choose the values that you want to see.`,
      `<b>Ctrl+Shift+L</b> switches a filter on and off in Excel and on this page.`,
      `<b>Insert → Chart</b> draws the selected cells. Start from the question: comparing things needs bars, following time needs a line.`,
      `<b>Share</b> has three levels. A viewer can look, a commenter can also write remarks, an editor can change everything.`
    ],
    sheet:{ rows:[['Item','Kind','Price'],['Notebook A5','Notebook',45],['Notebook B5','Notebook',30],['Gel pen','Pen',20],['Notebook A4','Notebook',80]],
      notes:[`Filter on Kind = Notebook hides row 4 for now.`, `Sort on Price, small to large, brings Notebook B5 to the top: ₹30 is the cheapest.`] },
    example:`A support team opens its list of 900 tickets, filters it to Open, sorts by date, and the oldest open ticket is in the first row. The other tickets come back when the filter is cleared.`,
    mistakes:[
      [`Sorting only the price column.`, `The prices move and the names stay, so every price belongs to a wrong item. Undo at once with Ctrl+Z, then select the whole table.`],
      [`Thinking that filtered rows are gone, and typing the data again.`, `Look for the filter arrow. Row numbers that jump, such as 1, 2, 5, show that rows are hidden.`]
    ],
    recap:`Sorting moves whole rows, a filter only hides, a chart starts with a question, and people get the lowest access that is enough for their work.`
  },
  challenges:[
    { id:'w2b1', title:`Best sellers first`, kicker:'Data > Sort range', type:'action',
      story:`Column B says how many were sold. Kavi wants the best seller on top before ordering new stock.`,
      task:`Select A1:B5 and sort it by <b>Sold</b>, largest first (Z→A).`,
      grid:{ cols:6, rows:8, data:{A1:'Item',B1:'Sold',A2:'Pen',B2:52,A3:'Bag',B3:87,A4:'Ruler',B4:41,A5:'Notebook',B5:66} },
      target:{ action:'sort', range:'A2:B5', col:'B', dir:'desc' },
      hints:[`Drag from A1 to B5, so that names and numbers are both selected.`,`Largest first is called descending. On the toolbar it is Z→A.`,`With A1:B5 selected, press Sort Z→A. Bag should be the first item.`],
      explain:`Bag 87, Notebook 66, Pen 52, Ruler 41. Each name moved together with its number, and the heading stayed on top.`, xp:18, coins:10
    },
    { id:'w2b2', title:`Who still has to pay?`, kicker:'Filter view', type:'action',
      story:`Four bills, and some are not paid yet. Kavi wants to call only those customers.`,
      task:`Turn on the <b>filter</b> and show only the rows with <b>Due</b> in column B.`,
      grid:{ cols:6, rows:8, data:{A1:'Bill',B1:'Status',A2:'B-201',B2:'Due',A3:'B-202',B3:'Paid',A4:'B-203',B4:'Due',A5:'B-204',B5:'Paid'} },
      target:{ action:'filter', col:'B', value:'Due' },
      hints:[`The filter button looks like a funnel. Ctrl+Shift+L works too.`,`A small arrow appears next to the letter B. Tap it.`,`Tap Clear, tick only Due, and press OK.`],
      explain:`B-201 and B-203 are left. The paid bills are hidden, not deleted: switch the filter off and they are back.`, xp:18, coins:10
    },
    { id:'w2b3', title:`Four shops, one picture`, kicker:'Insert > Chart', type:'mcq',
      story:`Kavi's cousins have shops too. They want to compare last month's sales of the four shops.`,
      task:`Which chart shows best who sold more?`,
      options:['A bar chart','A line chart','A pie chart of one shop','A scatter chart'], answer:0,
      why:[``, `A line suggests that one shop turns into the next. Lines are for time.`, `One shop alone can't be compared with anything.`, `A scatter chart compares two numbers per point, such as price and sales.`],
      hints:[`You compare separate things, not days that follow each other.`,`Our eyes compare lengths very well.`,`One bar per shop, next to each other.`],
      explain:`Bars start at zero and stand side by side, so the longest one wins at a glance.`, xp:12, coins:6
    },
    { id:'w2b4', title:`Boss: who may do what?`, kicker:'Sharing & permissions', type:'mcq', boss:true,
      story:`Kavi shares the accounts. Meena enters sales every day. The tax adviser should ask questions about single cells, but must not change a number.`,
      task:`Which access does the tax adviser get?`,
      options:['Viewer','Commenter','Editor','No access, send a photo'], answer:1,
      why:[`A viewer can only look and can't leave a question on a cell.`, ``, `An editor can change every number, also by accident.`, `On a photo nobody can check a formula or answer a question.`],
      hints:[`Give the lowest level that still lets the person work.`,`Looking is not enough: there must be a place for questions.`,`There is a level between looking and editing.`],
      explain:`A commenter reads everything and writes remarks on cells, while the numbers stay safe. Meena needs Editor.`, xp:20, coins:12
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w3', icon:'🔗', name:'Cell References', tagline:'What moves when you copy',
  lesson:{
    title:`One formula for a thousand rows`,
    prof:`Kavi has 1000 items. Nobody writes 1000 formulas: you write one and copy it down. While it is copied, the sheet changes the addresses in it, row by row. Mostly that is what you want. Sometimes one address must <b>stay</b>, for example the cell with the discount. A dollar sign pins it.`,
    words:[
      [`Reference`, `A cell address inside a formula.`],
      [`Relative`, `A1 without dollars. It moves when the formula is copied.`],
      [`Absolute`, `$A$1. Column and row are pinned, so it never moves.`],
      [`Mixed`, `One part is pinned: $A1 keeps the column, A$1 keeps the row.`]
    ],
    points:[
      `Read the dollar as "<b>keep the next part</b>". In $A1 it stands before A, so the column stays. In A$1 it stands before 1, so the row stays.`,
      `Copy <code>=A2*B2</code> one row down and it becomes <code>=A3*B3</code>. Each row reads its own cells.`,
      `Copy <code>=A2*$E$1</code> one row down and it becomes <code>=A3*$E$1</code>. The price changes, the discount cell stays.`,
      `Moving a formula with cut and paste is different: all its references stay the same.`,
      `Put rates such as tax or discount into <b>their own cell</b> and point to it. Then one change updates the whole sheet.`,
      `<b>F4</b> puts the dollars in while you type a formula: $A$1, A$1, $A1, A1, and round again.`
    ],
    sheet:{ rows:[['Price','Qty','Total','Discount'],[100,2,'=A2*B2',0.1],[250,1,'=A3*B3',''],[40,5,'=A4*B4',''],['After discount','','=C2*(1-$D$2)','']],
      notes:[`Written once in C2.`, `Copied down: 2 became 3 in both references.`, `Copied again.`, `$D$2 would stay the same in every copy, so all totals use the same 10%.`] },
    example:`A travel office has the dollar rate in $F$1 and 300 hotel prices in dollars. Each row calculates <code>=B2*$F$1</code>. In the morning somebody types the new rate in one cell, and 300 prices in rupees are correct again.`,
    mistakes:[
      [`Copying =A2*E1 down without dollars.`, `Row 3 reads E2, which is empty, so the result is 0. Pin it: =A2*$E$1.`],
      [`Typing the rate into every formula: =A2*0.18.`, `When the rate changes, you must find and repair all of them. Keep it in one cell.`]
    ],
    recap:`No dollar moves, a dollar stays. It pins only the part that comes right after it.`
  },
  challenges:[
    { id:'w3c1', title:`Price times quantity`, kicker:'Relative reference', type:'formula',
      story:`Three customers, three bills. Write the first formula in a way that can be copied down.`,
      task:`In C1, multiply A1 by B1.`,
      grid:{ cols:6, rows:8, data:{A1:45,B1:6,A2:10,B2:20,A3:80,B3:2} },
      target:{ cell:'C1', value:270, mustUse:[] },
      hints:[`Point to the two cells. Don't type 45 and 6.`,`Multiplying is written with a star: *`,`Try =A1*B1.`],
      explain:`45 × 6 = 270. Now drag the small square at the corner of C1 down to C3. The copies read =A2*B2 and =A3*B3 without any typing.`, xp:15, coins:8
    },
    { id:'w3c2', title:`One tax rate for all`, kicker:'Absolute reference', type:'formula',
      story:`The GST rate is in B1 and belongs to every price in column A.`,
      task:`In C1, multiply A1 by the rate in B1. Pin B1 so that a copy still reads it.`,
      grid:{ cols:6, rows:8, data:{A1:250, B1:0.12, A2:400, A3:60} },
      target:{ cell:'C1', value:30, mustUse:['$B$1'] },
      hints:[`A1 may move, B1 must stay.`,`To pin a cell completely, both the letter and the number get a dollar.`,`Try =A1*$B$1.`],
      explain:`12% of 250 is 30. In row 2 the copy says =A2*$B$1: the price moved on, the rate stayed.`, xp:20, coins:10
    },
    { id:'w3c3', title:`Pin the column only`, kicker:'Mixed reference', type:'formula',
      story:`Column A has the normal price. Every column to the right adds something to it, so all of them must read column A, each in its own row.`,
      task:`In C1, add 15 to A1. Pin the <b>column</b> of A1, but not the row.`,
      grid:{ cols:6, rows:8, data:{A1:80, A2:120} },
      target:{ cell:'C1', value:95, mustUse:['$A1'] },
      hints:[`Only one dollar is needed.`,`It stands before the part that must stay: the letter.`,`Try =$A1+15.`],
      explain:`Copied to the right it still reads column A. Copied down it reads $A2, because the row is free.`, xp:20, coins:10
    },
    { id:'w3c3b', title:`One step to the right`, kicker:'Relative vs absolute', type:'mcq',
      story:`C1 contains =A1*$B$1. Kavi copies it to D1, one column to the right.`,
      task:`What does D1 contain?`,
      options:['=B1*$C$1','=B1*$B$1','=A1*$B$1','=A2*$B$1'], answer:1,
      why:[`$B$1 has dollars on both parts, so it can't become $C$1.`, ``, `A1 has no dollar, so it moves with the copy.`, `The row changes only when you copy up or down.`],
      hints:[`Take the two references one by one.`,`A1 is free. One step to the right turns A into B.`,`$B$1 is pinned on both sides.`],
      explain:`A1 becomes B1 and $B$1 stays. If the result must still use column A, write =$A1*$B$1.`, xp:12, coins:6
    },
    { id:'w3c4', title:`Boss: read the dollar`, kicker:'Boss Battle', type:'mcq', boss:true,
      story:`In a price table you find the formula =$A3*C$1.`,
      task:`What is pinned in <b>C$1</b>?`,
      options:['The column','Nothing','The row','Column and row'], answer:2,
      why:[`There is no dollar before C, so the column is free.`, `There is a dollar, so one part is pinned.`, ``, `That would be $C$1, with two dollars.`],
      hints:[`Look at what comes right after the dollar.`,`It is a number.`,`Numbers are rows.`],
      explain:`The dollar stands before the 1, so row 1 stays while the column can move. $A3 does the opposite. With this pair, one formula fills a whole multiplication table.`, xp:20, coins:12
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w4', icon:'⚠', name:'Errors', tagline:'What the red words mean',
  lesson:{
    title:`An error is a message`,
    prof:`Suddenly Kavi's total shows <b>#VALUE!</b> and the first thought is: I broke it. You didn't. An error is the sheet telling you what kind of problem it found. Read the word, look at the cells the formula uses, and the repair often takes ten seconds.`,
    words:[
      [`Error value`, `A result that starts with #. It says why the calculation did not work.`],
      [`Denominator`, `The number you divide by. In A1/C1 it is C1.`],
      [`Data type`, `The kind of content: number, text, date, or TRUE and FALSE.`]
    ],
    points:[
      `<b>#DIV/0!</b> You divided by zero or by an empty cell. Look at the cell after the /.`,
      `<b>#REF!</b> The formula points to a cell that no longer exists, mostly after a row or column was deleted. Undo, or point to the right cell.`,
      `<b>#VALUE!</b> Text stands where a number is needed. "12 pcs" and "twelve" are text.`,
      `<b>#NAME?</b> The sheet doesn't know a word in the formula: a spelling mistake in the function, or text without quotes.`,
      `<b>#N/A</b> Not available: a search ran, but found nothing.`,
      `One error spreads. If B1 is wrong, every formula that reads B1 is wrong too. Go back to the <b>first</b> one.`
    ],
    sheet:{ rows:[['Sales','Bills','Per bill'],[1200,4,'=A2/B2'],[900,0,'=A3/B3'],['zero',5,'=A4/B4'],[600,3,'=SUMM(A5:B5)']],
      notes:[`A normal result: 1200 / 4.`, `B3 is 0, and nobody can divide by 0.`, `A4 has a word. Text can't be divided.`, `There is no function named SUMM.`] },
    example:`A report shows #REF! on Monday morning. On Friday somebody deleted column F because it "looked empty". Undo is gone by now, but the version history (File → Version history) still has Friday's sheet.`,
    mistakes:[
      [`Typing over the error with a number.`, `The red word is gone, but the formula too, and next month the number is old. Repair the cause.`],
      [`Checking the last formula first.`, `It may only repeat an error from another cell. Look at the cells it reads.`]
    ],
    recap:`DIV: divided by zero. REF: the cell is gone. VALUE: text instead of a number. NAME: unknown word. N/A: not found.`
  },
  challenges:[
    { id:'w4c1', title:`Divided by nothing`, kicker:'#DIV/0!', type:'formula',
      story:`B1 divides the sales in A1 by the number of bills in C1. Nobody has entered the bills yet, so there is a 0.`,
      task:`There were <b>8</b> bills. Repair the data, not the formula.`,
      grid:{ cols:6, rows:8, data:{A1:960, C1:0, B1:'=A1/C1'} },
      target:{ cell:'C1', value:8 },
      hints:[`#DIV/0! is about the number after the / sign.`,`The formula in B1 reads that number from C1.`,`Type 8 in C1 and watch B1.`],
      explain:`B1 shows 120 now. The formula was fine all the time; it only waited for a real number.`, xp:15, coins:8
    },
    { id:'w4c2', title:`The cell is gone`, kicker:'#REF!', type:'formula',
      story:`B1 used to add a delivery fee of 50 to an amount. Then the column with the amount was deleted. The amount is in A1 now.`,
      task:`Repair B1: A1 plus 50.`,
      grid:{ cols:6, rows:8, data:{A1:480, B1:'=#REF!+50'} },
      target:{ cell:'B1', value:530, mustUse:['A1'] },
      hints:[`Tap B1 and look at the formula bar. #REF! stands where an address was.`,`Put the address of the amount there.`,`Try =A1+50.`],
      explain:`480 + 50 = 530. The sheet can't guess which cell you mean after a deletion, so #REF! always needs your decision.`, xp:15, coins:8
    },
    { id:'w4c3', title:`A word between numbers`, kicker:'#VALUE!', type:'formula',
      story:`C1 adds the stock of two shelves. Meena wrote one of them as a word.`,
      task:`Change A1 from "fifteen" to the number <b>15</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'fifteen', B1:20, C1:'=A1+B1'} },
      target:{ cell:'A1', value:15 },
      hints:[`#VALUE! means that a cell has the wrong kind of content.`,`Look at A1. For us it is a number, for the sheet it is seven letters.`,`Type 15 in A1.`],
      explain:`C1 shows 35 now. In real files the text is harder to see: "15 " with a space or "15 pcs". Text sits on the left side of a cell and numbers on the right, and that is a good first clue.`, xp:15, coins:8
    },
    { id:'w4c4', title:`One letter too many`, kicker:'#NAME?', type:'formula',
      story:`Someone wrote =SUMM(A1:A3) and got #NAME?.`,
      task:`Write the correct formula in B1: the sum of A1:A3.`,
      grid:{ cols:6, rows:8, data:{A1:35,A2:15,A3:70} },
      target:{ cell:'B1', value:120, mustUse:['SUM'] },
      hints:[`#NAME? means: I don't know this word.`,`The function has only one M.`,`Try =SUM(A1:A3).`],
      explain:`While you type, the sheet suggests function names. Take one from the list, and spelling mistakes can't happen.`, xp:15, coins:8
    },
    { id:'w4c4b', title:`Nothing found`, kicker:'Lookup errors', type:'mcq',
      story:`A formula looks for the price of "Stapler" in the price list and shows #N/A.`,
      task:`What is the most likely reason?`,
      options:['The function name is spelled wrong','There is no "Stapler" in the list','The price is zero','The price list was deleted'], answer:1,
      why:[`That gives #NAME?.`, ``, `Then the result would simply be 0.`, `That gives #REF!.`],
      hints:[`N/A stands for "not available".`,`The formula worked. The search had no result.`,`Compare the searched word with the list, letter by letter.`],
      explain:`The search ran and found no match. Check the spelling and hidden spaces: "Stapler" and "Stapler " are different texts.`, xp:12, coins:6
    },
    { id:'w4c5', title:`Boss: find the cause`, kicker:'Boss Battle', type:'mcq', boss:true,
      story:`Yesterday =B2*C2 worked. Today it shows #VALUE!. Meena pasted new data in the evening, and C2 now contains <b>5 kg</b>.`,
      task:`What went wrong?`,
      options:['C2 is empty','Column C was deleted','C2 is text, not a number','The star must be an x'], answer:2,
      why:[`An empty cell counts as 0, so the result would be 0.`, `A deleted column gives #REF!.`, ``, `The star is the correct sign for multiplying.`],
      hints:[`#VALUE! is about the kind of content.`,`Can you multiply "5 kg" by 3 on a calculator?`,`The letters turn the whole cell into text.`],
      explain:`"5 kg" is text. Store the 5 as a number and write the unit in the heading: Weight (kg).`, xp:20, coins:12
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w5', icon:'🧰', name:'Productivity Functions', tagline:'Small helpers for every day',
  lesson:{
    title:`Small helpers for every day`,
    prof:`Kavi's file grows: one tab for sales, one for customers, one for salaries. The same little jobs come back every day. How many entries are there? Which names are double? What is today's date? For each of them there is a short function, and tabs can read from each other.`,
    words:[
      [`Sheet tab`, `One page of the file. The tabs are at the bottom.`],
      [`Conditional formatting`, `Colour that depends on a rule. When the value changes, the colour changes too.`],
      [`Spill`, `One formula fills several cells with its results.`],
      [`Format code`, `Letters that say how a date is written: dd is the day, mmm the short month, yyyy the year.`]
    ],
    points:[
      `<code>=COUNT(A1:A10)</code> counts the cells with <b>numbers</b>. <code>=COUNTA(A1:A10)</code> counts everything that is not empty, also text.`,
      `<code>=CONCAT(A1,B1)</code> joins two texts without a space. <code>=A1&amp;" "&amp;B1</code> does it with a space.`,
      `<code>=TODAY()</code> is today's date. It has brackets, but nothing between them.`,
      `<code>=TEXT(TODAY(),"dd-mmm-yyyy")</code> writes a date the way you want, such as 05-Jan-2027. The result is text.`,
      `<code>=UNIQUE(A1:A100)</code> lists every value once and spills downwards.`,
      `<code>=Payroll!B2</code> reads cell B2 of the tab Payroll. A name with a space needs single quotes: <code>='My shop'!B2</code>.`,
      `<b>Format → Conditional formatting</b> colours cells by a rule, for example every amount above 1000.`
    ],
    sheet:{ rows:[['Customer','Paid','Different names'],['Asha',200,'=UNIQUE(A2:A5)'],['Ravi','',''],['Asha',150,''],['Imran',90,''],['Payments','=COUNT(B2:B5)','']],
      notes:[`UNIQUE stands in C2 only. Ravi and Imran spilled into the cells below.`, `Four rows, but only three numbers. Ravi's cell is empty.`] },
    example:`A school has the tabs Students, Fees and Results. The front page shows <code>=COUNTA(Students!A2:A500)</code>: the number of students, always up to date, without opening the other tab.`,
    mistakes:[
      [`Using COUNT for names and getting 0.`, `COUNT sees only numbers. Use COUNTA for text.`],
      [`Something stands in the way of a spill.`, `UNIQUE never writes over your data. Sheets shows #REF!, Excel #SPILL!. Empty the cells below the formula.`],
      [`Calculating with the result of TEXT.`, `It is text. Calculate with the real date first, format it last.`]
    ],
    recap:`COUNT for numbers, COUNTA for everything, UNIQUE for a list without repeats, TabName!A1 for another tab.`
  },
  challenges:[
    { id:'w5c1', title:`How many have paid?`, kicker:'COUNT', type:'formula',
      story:`Column A has one row per customer. An amount means paid, an empty cell means not yet.`,
      task:`In B1, count the numbers in A1:A6.`,
      grid:{ cols:6, rows:8, data:{A1:250,A2:90,A4:400,A6:120} },
      target:{ cell:'B1', value:4, mustUse:['COUNT'] },
      hints:[`You want to know how many, not how much.`,`COUNT looks only at cells with a number.`,`Try =COUNT(A1:A6).`],
      explain:`4 of 6 customers have paid. SUM would answer another question: how much money came in.`, xp:15, coins:8
    },
    { id:'w5c2', title:`Build a bill number`, kicker:'CONCAT', type:'formula',
      story:`Every bill number is a shop code and a number, written together.`,
      task:`In C1, join A1 and B1.`,
      grid:{ cols:6, rows:8, data:{A1:'KAVI-', B1:'0427'} },
      target:{ cell:'C1', value:'KAVI-0427', mustUse:['CONCAT'] },
      hints:[`Joining texts is called concatenating.`,`The function CONCAT takes the two cells, with a comma between them.`,`Try =CONCAT(A1,B1).`],
      explain:`CONCAT puts nothing between the parts. That is right for a code. In a real sheet, format B1 as text first, or 0427 becomes 427. For first and last name you want a space: =A1&" "&B1.`, xp:15, coins:8
    },
    { id:'w5c3', title:`Date on the bill`, kicker:'TEXT + TODAY', type:'formula',
      story:`Every printed bill should carry the date of the day, written like 05-Jan-2027.`,
      task:`In A1, show today's date in the form <b>dd-mmm-yyyy</b>.`,
      grid:{ cols:6, rows:8, data:{} },
      target:{ cell:'A1', mustUse:['TEXT','TODAY'], patternType:'date-ddmmmyyyy' },
      hints:[`TODAY() gives the date. Another function decides how it looks.`,`TEXT has two parts: the date and the format code in quotes.`,`Try =TEXT(TODAY(),"dd-mmm-yyyy").`],
      explain:`Tomorrow the cell shows tomorrow's date. For a bill that must keep its date forever, type the date instead: Ctrl+; does it in one step.`, xp:18, coins:10
    },
    { id:'w5c4', title:`Which towns do we deliver to?`, kicker:'UNIQUE', type:'formula',
      story:`Column A has the town of every order. Kavi wants each town once.`,
      task:`In C1, list the different towns of A1:A6.`,
      grid:{ cols:6, rows:8, data:{A1:'Madurai',A2:'Theni',A3:'Madurai',A4:'Karur',A5:'Theni',A6:'Salem'} },
      target:{ cell:'C1', spillRows:[['Madurai'],['Theni'],['Karur'],['Salem']], mustUse:['UNIQUE'] },
      hints:[`One function keeps the first of each value and drops the repeats.`,`Write it only in C1. The other results fill the cells below.`,`Try =UNIQUE(A1:A6).`],
      explain:`Four towns, in the order they first appear. When an order from a new town comes in, the list grows by itself.`, xp:18, coins:10
    },
    { id:'w5c5', title:`Look into another tab`, kicker:'Multiple sheets', type:'formula',
      story:`Meena's salary is in the tab <b>Payroll</b>, cell B2. The front page should show it.`,
      task:`In A1, read cell B2 of the tab Payroll.`,
      grid:{ cols:6, rows:8, data:{}, otherSheet:{name:'Payroll', data:{A1:'Name',B1:'Salary',A2:'Meena',B2:14500}} },
      target:{ cell:'A1', value:14500, mustUse:["Payroll!B2"] },
      hints:[`The address starts with the name of the tab.`,`An exclamation mark stands between the tab and the cell.`,`Try =Payroll!B2.`],
      explain:`14500 comes straight from the other tab. Change it there and the front page changes. You never have to keep the same number in two places.`, xp:20, coins:12
    },
    { id:'w5c6', title:`Boss: colour the good days`, kicker:'Conditional formatting', type:'action', boss:true,
      story:`Kavi doesn't want to read five numbers. Days above ₹1000 should turn green by themselves.`,
      task:`Select A1:A5 and make a conditional formatting rule: greater than <b>1000</b>, green.`,
      grid:{ cols:6, rows:8, data:{A1:1250,A2:840,A3:1000,A4:1610,A5:720} },
      target:{ action:'condformat', range:'A1:A5', op:'>', value:1000, color:'green' },
      hints:[`Select the five cells first. The rule belongs to the selection.`,`Open Conditional formatting. Choose > and type 1000.`,`Press Apply. A1 and A4 turn green, but A3 with exactly 1000 does not.`],
      explain:`The rule stays awake. Type 1300 in A2 and it turns green too. If 1000 itself should count, the rule needs ≥.`, xp:22, coins:14
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w6', icon:'🛡', name:'Data Tools', tagline:'Keep the data clean and safe',
  lesson:{
    title:`Stop mistakes before they happen`,
    prof:`Three people type in Kavi's file now. One writes "Chennai", one "chennai " and one "Chenai". For the eye it is one city, for the sheet there are three. Cleaning later costs hours. It is much cheaper to let the sheet accept <b>only correct entries</b>, and to lock what nobody should touch.`,
    words:[
      [`Data validation`, `A rule about what may be typed in a cell.`],
      [`Dropdown`, `A list to choose from. Nobody can misspell a word they don't type.`],
      [`Protected range`, `Cells that others can't change.`],
      [`Pivot table`, `A summary that groups rows and adds them up, without a formula.`]
    ],
    points:[
      `<b>Data → Data validation</b> allows only a list of words, or only numbers between two limits.`,
      `<b>Edit → Find and replace</b> (Ctrl+H) changes a word everywhere at once. Look at how many cells it changed.`,
      `<b>Right-click → Comment</b> puts a question on a cell. The number stays as it is, and colleagues can answer.`,
      `<b>Data → Protect sheets and ranges</b> locks headings and formulas against accidents.`,
      `<b>Insert → Pivot table</b> turns thousands of rows into a small table: one line per group.`,
      `<b>File → Download</b> saves the sheet as Excel, PDF or CSV for people who work with other programs.`,
      `Keys that save time: Ctrl+Shift+V pastes values without formulas, Ctrl+Arrow jumps to the edge of the data, Ctrl+Space selects the column, Shift+Space the row.`
    ],
    sheet:{ rows:[['City','Orders','Counted as Chennai'],['Chennai',4,'=IF(A2="Chennai",B2,0)'],['Chenai',3,'=IF(A3="Chennai",B3,0)'],['Chennai ',5,'=IF(A4="Chennai",B4,0)'],['All','=SUM(B2:B4)','=SUM(C2:C4)']],
      notes:[`Spelled correctly, so its 4 orders count.`, `One n is missing: 3 orders are lost.`, `A space at the end, which nobody can see: 5 orders are lost.`, `There were 12 orders.`, `The report says 4. A dropdown would have prevented this.`] },
    example:`A clinic lets the reception choose the doctor from a dropdown and accepts only ages from 0 to 120. When the year is over, the report needs no cleaning at all.`,
    mistakes:[
      [`Colouring wrong entries red and thinking they are blocked.`, `Conditional formatting only shows them. Only validation stops them.`],
      [`Replacing "1" with "one" in the whole sheet.`, `Then 2100 becomes "2one00". Search for something longer and check the result.`]
    ],
    recap:`Validation stops wrong entries, protection stops wrong changes, comments ask, and a pivot table summarises.`
  },
  challenges:[
    { id:'w6c1', title:`Choose, don't type`, kicker:'Data validation — list', type:'action',
      story:`Column B says how a customer paid. So far there is "Cash", "cash" and "csh".`,
      task:`Give B1:B4 a dropdown with these items: <b>Cash, UPI, Card, Credit</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'Bill 1',A2:'Bill 2',A3:'Bill 3',A4:'Bill 4'} },
      target:{ action:'validation-list', range:'B1:B4', options:['Cash','UPI','Card','Credit'] },
      hints:[`Select B1:B4 first, then open Data validation.`,`The rule type is a dropdown list of items.`,`Type Cash, UPI, Card, Credit with commas and press Apply.`],
      explain:`Every cell has a list now. All reports about payments will find exactly four words, never six spellings.`, xp:18, coins:10
    },
    { id:'w6c2', title:`Only sensible numbers`, kicker:'Data validation — number range', type:'action',
      story:`Discounts in the shop go from 0 to 40 percent. Last week somebody typed 400.`,
      task:`Let A1:A5 accept only numbers between <b>0</b> and <b>40</b>.`,
      grid:{ cols:6, rows:8, data:{} },
      target:{ action:'validation-range', range:'A1:A5', min:0, max:40 },
      hints:[`It is the same window as for the dropdown.`,`Change the rule type to "Number between".`,`The smallest number is 0, the largest is 40.`],
      explain:`Try it: type 400 in A1. The sheet refuses it. The mistake never gets into the data, so nobody has to find it later.`, xp:18, coins:10
    },
    { id:'w6c3', title:`A new name everywhere`, kicker:'Find and replace', type:'action',
      story:`The supplier "Raj" is called "Raj Traders" now, and the name is in many cells.`,
      task:`Replace every <b>Raj</b> with <b>Raj Traders</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'Raj',A2:'Bill Raj',A3:'Mani',B1:'Pay Raj on Friday'} },
      target:{ action:'findreplace', find:'Raj', replace:'Raj Traders' },
      hints:[`Ctrl+H opens the window.`,`The old word goes into the first box, the new one into the second.`,`Find Raj, replace with Raj Traders, then Apply. Three cells change.`],
      explain:`All three cells changed at once, and Mani stayed. Do it only once: a second time would give "Raj Traders Traders".`, xp:15, coins:8
    },
    { id:'w6c4', title:`Ask, don't change`, kicker:'Comments', type:'action',
      story:`A1 says that one pen costs ₹1000. That looks wrong, but only Kavi knows.`,
      task:`Put a <b>comment</b> on A1 and ask about it, for example "Is this price correct?"`,
      grid:{ cols:6, rows:8, data:{A1:1000, B1:'Price of one pen'} },
      target:{ action:'comment', cell:'A1' },
      hints:[`Select A1. The number itself must stay.`,`The button looks like a speech bubble.`,`Type your question and press Apply. A small corner marks the cell.`],
      explain:`The question sits on the cell it is about, and the data is untouched. Never correct a number that you only <b>think</b> is wrong.`, xp:12, coins:6
    },
    { id:'w6c5', title:`Hands off the headings`, kicker:'Protect ranges', type:'action',
      story:`Meena typed a sale over the heading "Price" by mistake, and all formulas that looked for it stopped working.`,
      task:`Protect A1:C1.`,
      grid:{ cols:6, rows:8, data:{A1:'Item',B1:'Price',C1:'Stock',A2:'Pen',B2:10,C2:140} },
      target:{ action:'protect', range:'A1:C1' },
      hints:[`Select the three headings.`,`Look for Protect, in the Data menu or on the toolbar.`,`A small lock appears in each of the three cells.`],
      explain:`Try to type in A1 now: it refuses. The rows below are still open for work. In Google Sheets you can also choose who may still edit.`, xp:18, coins:10
    },
    { id:'w6c5b', title:`Show or stop?`, kicker:'Validation vs formatting', type:'mcq',
      story:`Nobody should be able to enter a negative quantity.`,
      task:`Which tool really prevents it?`,
      options:['Conditional formatting','Data validation','A comment on the heading','A filter'], answer:1,
      why:[`It paints the wrong number red, but the number is saved.`, ``, `A comment is a request. It can't stop anybody.`, `A filter hides rows that are already there.`],
      hints:[`Three of them do something after the number is already in the sheet.`,`One of them acts at the moment of typing.`,`You used it for the discount.`],
      explain:`Validation refuses the entry. Colour is still useful, for values that are allowed but unusual.`, xp:12, coins:6
    },
    { id:'w6c6', title:`Boss: one line per shelf`, kicker:'Pivot tables', type:'action', boss:true,
      story:`Every sale has a kind of product and an amount. Kavi wants one line per kind.`,
      task:`Make a pivot table: group by <b>Kind</b> (column A) and add up <b>Amount</b> (column B).`,
      grid:{ cols:6, rows:10, data:{A1:'Kind',B1:'Amount',A2:'Paper',B2:300,A3:'Pens',B3:120,A4:'Paper',B4:450,A5:'Pens',B5:80,A6:'Bags',B6:600} },
      target:{ action:'pivot', groupCol:'A', valueCol:'B', agg:'sum' },
      hints:[`Insert → Pivot table opens a new sheet with settings on the side.`,`Rows decides the groups, Values decides what is added up.`,`Rows: Kind. Values: Amount with SUM.`],
      explain:`Paper 750, Pens 200, Bags 600, and 1550 in total. You wrote no formula. The last world is all about pivot tables.`, xp:25, coins:16
    },
    { id:'w6c7', title:`Only the numbers, please`, kicker:'Keyboard shortcuts', type:'mcq',
      story:`Column D has formulas. Kavi wants to send the results to someone, without the formulas behind them.`,
      task:`Which keys paste only the values?`,
      options:['Ctrl + V','Ctrl + Shift + V','Ctrl + Space','Ctrl + H'], answer:1,
      why:[`This pastes everything, formulas too.`, ``, `This selects the whole column.`, `This opens Find and replace.`],
      hints:[`It is the normal paste with one more key.`,`The extra key is Shift.`,`Ctrl + Shift + V.`],
      explain:`The result is stored as a plain number. It won't change any more, also when the cells behind the old formula change.`, xp:12, coins:6
    },
    { id:'w6c8', title:`A file for the accountant`, kicker:'Exporting', type:'mcq',
      story:`The accountant works in Excel, without internet, and wants to see the formulas.`,
      task:`What does Kavi send from Google Sheets?`,
      options:['File → Download → PDF','File → Download → Microsoft Excel (.xlsx)','A screenshot','File → Download → CSV'], answer:1,
      why:[`A PDF is good for reading and printing, but has no formulas.`, ``, `Nobody can calculate with a picture.`, `A CSV has only the values of one tab: no formulas and no colours.`],
      hints:[`The file must open in Excel and keep its formulas.`,`Look in the File menu, under Download.`,`The ending of an Excel file is .xlsx.`],
      explain:`.xlsx keeps all tabs, formulas and formats. Use PDF for something to print, and CSV for moving plain data into another program, such as Python.`, xp:12, coins:6
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w7', icon:'🧠', name:'Logical Operators', tagline:'Yes or no questions',
  lesson:{
    title:`Teach the sheet to decide`,
    prof:`All day long Kavi decides by simple rules. Stock below 10? Order more. Regular customer and a bill above ₹500? Give a discount. Every rule is a question with the answer yes or no. The sheet calls these answers <b>TRUE</b> and <b>FALSE</b>, and with four small functions you can turn any shop rule into a formula.`,
    words:[
      [`Condition`, `A question that is TRUE or FALSE, such as B2<10.`],
      [`Comparison operator`, `The sign between the two sides: =, <>, >, <, >= or <=.`],
      [`Nesting`, `Putting one function inside another, such as AND inside IF.`],
      [`Edge case`, `The value right on the border, such as exactly 10 in the rule "below 10". Always test it.`]
    ],
    points:[
      `<code>=</code> equal, <code>&lt;&gt;</code> not equal, <code>&gt;</code> more than, <code>&lt;</code> less than, <code>&gt;=</code> this or more, <code>&lt;=</code> this or less.`,
      `<code>=AND(B2&lt;10,C2="Pen")</code> is TRUE only if <b>all</b> parts are TRUE.`,
      `<code>=OR(B2&lt;10,C2="Pen")</code> is TRUE if <b>at least one</b> part is TRUE.`,
      `<code>=NOT(C2="Pen")</code> turns TRUE into FALSE and FALSE into TRUE.`,
      `AND and OR only answer TRUE or FALSE. To show a word or a number, put them into IF: <code>=IF(AND(…),"Order","Wait")</code>.`,
      `Build a long rule from the inside out. Write the inner part alone in a cell, check its answer, then wrap the next function around it.`
    ],
    sheet:{ rows:[['Item','Stock','Sold a lot?','Order?'],['Pen',6,'Yes','=IF(AND(B2<10,C2="Yes"),"Order","Wait")'],['Stapler',3,'No','=IF(AND(B3<10,C3="Yes"),"Order","Wait")'],['Notebook',10,'Yes','=IF(AND(B4<10,C4="Yes"),"Order","Wait")']],
      notes:[`6 is below 10, and it sells well. Both are TRUE.`, `Low stock, but nobody buys it. One FALSE is enough to say no.`, `Exactly 10 is <b>not</b> below 10. If 10 should count, write <=.`] },
    example:`A college gives a scholarship to students with at least 85% who also come from the district or play for the state: <code>=IF(AND(B2&gt;=0.85,OR(C2="Yes",D2="State")),"Scholarship","No")</code>.`,
    mistakes:[
      [`Writing 10<B2<20 as in maths.`, `The sheet compares 10<B2 first and then TRUE<20. Write =AND(B2>10,B2<20).`],
      [`Mixing up AND and OR because of everyday language. "Show me Chennai and Madurai" means OR: no city is both.`, `Ask: must one row fit both parts, or is one enough?`]
    ],
    recap:`AND needs all, OR needs one, NOT turns around, and IF turns the answer into something to read. Test the value on the border.`
  },
  challenges:[
    { id:'w7c1', title:`Everything except`, kicker:'Comparison operators', type:'mcq',
      story:`Kavi wants to mark every bill that is not from Chennai.`,
      task:`Which sign means "not equal to"?`,
      options:['=','<>','>=','!='], answer:1,
      why:[`This is "equal to".`, ``, `This means "this or more".`, `Python and JavaScript write it like this. Sheets and Excel don't know it.`],
      hints:[`It is made of two signs.`,`Smaller or larger, but never the same.`,`The signs are < and >, written together.`],
      explain:`<code>=A1&lt;&gt;"Chennai"</code> is TRUE for every other text, also for an empty cell.`, xp:10, coins:5
    },
    { id:'w7c2', title:`Time to order`, kicker:'IF', type:'formula',
      story:`When fewer than 10 pieces are left, Kavi has to order new ones.`,
      task:`In B1, show <b>Order</b> if A1 is less than 10, otherwise <b>Enough</b>.`,
      grid:{ cols:6, rows:8, data:{A1:7} },
      target:{ cell:'B1', value:'Order', mustUse:['IF'] },
      hints:[`The question compares A1 with 10.`,`"Less than" is the sign <, and both words need quotes.`,`Try =IF(A1<10,"Order","Enough").`],
      explain:`7 is less than 10. Type 10 in A1 and the word changes to Enough: the border itself is not "less than".`, xp:15, coins:8
    },
    { id:'w7c3', title:`Both must fit`, kicker:'AND', type:'formula',
      story:`Free gift wrapping is for bills of at least ₹300 <b>and</b> at most 5 items, because wrapping takes time.`,
      task:`B1 is the bill, C1 the number of items. In D1, show <b>Wrap</b> if both rules fit, otherwise <b>No</b>.`,
      grid:{ cols:6, rows:8, data:{B1:360, C1:4} },
      target:{ cell:'D1', value:'Wrap', mustUse:['AND'] },
      hints:[`"At least 300" is >=300. "At most 5" is <=5.`,`Put both into AND, and AND into IF.`,`Try =IF(AND(B1>=300,C1<=5),"Wrap","No").`],
      explain:`360 is enough and 4 items are few enough: TRUE and TRUE. Change C1 to 6 and the answer is No, although the bill is still high enough.`, xp:18, coins:10
    },
    { id:'w7c4', title:`One is enough`, kicker:'OR', type:'formula',
      story:`Kavi delivers when the customer is over 60 years old <b>or</b> lives in the same street.`,
      task:`D1 is the age, E1 says whether it is the same street. In F1, show <b>Deliver</b> if D1 is more than 60 or E1 is "Yes", otherwise <b>Pick up</b>.`,
      grid:{ cols:6, rows:8, data:{D1:34, E1:'Yes'} },
      target:{ cell:'F1', value:'Deliver', mustUse:['OR'] },
      hints:[`One TRUE is enough, so you need OR.`,`The two parts are D1>60 and E1="Yes".`,`Try =IF(OR(D1>60,E1="Yes"),"Deliver","Pick up").`],
      explain:`34 is not over 60, but the street fits, and that is enough. With AND this customer would have to walk.`, xp:18, coins:10
    },
    { id:'w7c5', title:`Turn it around`, kicker:'NOT', type:'formula',
      story:`Orders can have many states: New, Packed, On the way. Only "Delivered" is finished, all others are still open.`,
      task:`In G1, show <b>Open</b> if F1 is not "Delivered", otherwise <b>Done</b>. Use NOT.`,
      grid:{ cols:6, rows:8, data:{F1:'Packed'} },
      target:{ cell:'G1', value:'Open', mustUse:['NOT'] },
      hints:[`Ask first whether F1 is "Delivered". Then turn the answer around.`,`NOT goes around the comparison: NOT(F1="Delivered").`,`Try =IF(NOT(F1="Delivered"),"Open","Done").`],
      explain:`Packed is not Delivered, so the order is open. You didn't have to list all the other states, also not the ones that somebody will invent next month.`, xp:18, coins:10
    },
    { id:'w7c6', title:`Boss: the discount rule`, kicker:'Nested AND/OR/IF', type:'formula', boss:true,
      story:`Kavi explains the rule: "A bill must be above ₹500. And the customer must be a member, or it must be a Sunday."`,
      task:`A1 is the bill, B1 is "Member" or "Guest", C1 is the day. In D1, show <b>10% off</b> if the rule fits, otherwise <b>Full price</b>.`,
      grid:{ cols:6, rows:8, data:{A1:720, B1:'Guest', C1:'Sunday'} },
      target:{ cell:'D1', value:'10% off', mustUse:['IF','AND','OR'] },
      hints:[`Start inside: member or Sunday is OR(B1="Member",C1="Sunday").`,`This whole OR is one part of an AND. The other part is A1>500.`,`Try =IF(AND(A1>500,OR(B1="Member",C1="Sunday")),"10% off","Full price").`],
      explain:`720 is above 500, and Sunday makes the OR true. Interviews love rules like this: say them in words first, then translate them from the inside out.`, xp:28, coins:18
    },
    { id:'w7c7', title:`A number that never wakes up`, kicker:'Dynamic vs static', type:'mcq',
      story:`Two people calculate rent plus electricity. One writes =A1+B1, the other =6000+850. Next month electricity is 910.`,
      task:`What happens when 910 is typed in B1?`,
      options:['Both results change','Only =A1+B1 changes','Only =6000+850 changes','No result changes'], answer:1,
      why:[`6000+850 doesn't look at any cell, so it can't notice B1.`, ``, `It is the other way round.`, `A1+B1 is calculated again as soon as B1 changes.`],
      hints:[`Which formula reads a cell?`,`Numbers written in the formula stay as they are.`,`A reference always looks at what is in the cell now.`],
      explain:`=A1+B1 is alive. Numbers written into a formula are called hard-coded, and they are the most common reason for an old number in a report.`, xp:15, coins:8
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w8', icon:'🎯', name:'Intermediate Formulas', tagline:'Count and add with a rule',
  lesson:{
    title:`Only the rows that fit`,
    prof:`"How much did we sell in total?" is easy. But the real questions sound like this: how much did we sell <b>to schools</b>? How many bills are <b>unpaid</b>? Every such question has a rule in it. SUMIF and COUNTIF take the rule and skip all other rows. If you learn only one world for an analyst interview, take this one.`,
    words:[
      [`Criterion`, `The rule that a cell must fit. Several of them are called criteria.`],
      [`Criteria range`, `The cells in which the rule is checked.`],
      [`Sum range`, `The cells that are added up when their row fits.`],
      [`Wildcard`, `A star stands for any text: "Note*" fits Notebook and Notepad.`]
    ],
    points:[
      `<code>=COUNTIF(A2:A100,"Due")</code> counts the cells that say Due.`,
      `<code>=SUMIF(A2:A100,"School",B2:B100)</code> looks for School in A and adds the numbers from B in the same rows.`,
      `<code>=AVERAGEIF(B2:B100,"&gt;500")</code> gives the average of all numbers above 500.`,
      `With an <b>S</b> at the end there can be many rules: COUNTIFS, SUMIFS, AVERAGEIFS. A row must fit all of them.`,
      `Careful with the order. SUMIF has the sum range <b>last</b>, SUMIFS has it <b>first</b>.`,
      `A comparison goes into quotes: <code>"&gt;500"</code>. If the limit is in a cell, join it: <code>"&gt;"&amp;E1</code>.`
    ],
    sheet:{ rows:[['Customer','Amount','Status'],['School',1200,'Paid'],['Asha',90,'Due'],['School',800,'Due'],['School total','=SUMIF(A2:A4,"School",B2:B4)',''],['Bills due','=COUNTIF(C2:C4,"Due")',''],['School and due','=SUMIFS(B2:B4,A2:A4,"School",C2:C4,"Due")','']],
      notes:[`Rows 2 and 4 are School: 1200 + 800.`, `Rows 3 and 4 say Due.`, `Only row 4 fits both rules: 800.`] },
    example:`A call centre has one row per call. <code>=COUNTIFS(B:B,"Billing",C:C,"&gt;10")</code> answers in one cell how many billing calls took longer than ten minutes.`,
    mistakes:[
      [`Ranges of different length, such as A2:A100 and B2:B90.`, `SUMIFS shows an error. Start and end all ranges in the same rows.`],
      [`Writing the parts of SUMIF into SUMIFS.`, `SUMIFS begins with the numbers to add. Use SUMIFS every time, also for one rule, and you only have to learn one order.`]
    ],
    recap:`Where do I look, what must be there, what do I add? SUMIFS starts with what to add.`
  },
  challenges:[
    { id:'w8c1', title:`Bills to chase`, kicker:'COUNTIF', type:'formula',
      story:`Column A has the state of six bills. Kavi wants to know how many customers to call.`,
      task:`In B1, count the cells in A1:A6 that say <b>Due</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'Paid',A2:'Due',A3:'Paid',A4:'Due',A5:'Due',A6:'Part paid'} },
      target:{ cell:'B1', value:3, mustUse:['COUNTIF'] },
      hints:[`Counting with a rule: COUNT and IF in one name.`,`First the range, then the word in quotes.`,`Try =COUNTIF(A1:A6,"Due").`],
      explain:`Three cells are exactly Due. Capital letters don't matter, "due" would count too. "Part paid" is another text.`, xp:18, coins:10
    },
    { id:'w8c2', title:`What did the school spend?`, kicker:'SUMIF', type:'formula',
      story:`Column B has the customer, column C the amount. The school asks for its total.`,
      task:`In D1, add the amounts in C1:C5 where B1:B5 says <b>School</b>.`,
      grid:{ cols:6, rows:8, data:{B1:'School',C1:640,B2:'Asha',C2:75,B3:'School',C3:1210,B4:'Office',C4:330,B5:'School',C5:150} },
      target:{ cell:'D1', value:2000, mustUse:['SUMIF'] },
      hints:[`Three parts: where to look, what to look for, what to add.`,`Look in B1:B5, add from C1:C5.`,`Try =SUMIF(B1:B5,"School",C1:C5).`],
      explain:`640 + 1210 + 150 = 2000. The rows of Asha and the office are skipped.`, xp:18, coins:10
    },
    { id:'w8c3', title:`The average big bill`, kicker:'AVERAGEIF', type:'formula',
      story:`Many tiny bills hide what the big customers spend. Kavi wants the average of bills above ₹200.`,
      task:`In B1, average the numbers in A1:A6 that are more than 200.`,
      grid:{ cols:6, rows:8, data:{A1:320,A2:45,A3:260,A4:200,A5:500,A6:30} },
      target:{ cell:'B1', value:360, mustUse:['AVERAGEIF'] },
      hints:[`It has the same shape as COUNTIF.`,`The rule is a comparison in quotes: ">200".`,`Try =AVERAGEIF(A1:A6,">200").`],
      explain:`320, 260 and 500 fit, and their average is 360. The bill of exactly 200 is not more than 200. A third part is only needed when the numbers are in another column than the rule.`, xp:20, coins:12
    },
    { id:'w8c4', title:`Two rules, one count`, kicker:'COUNTIFS', type:'formula',
      story:`Column A says if a customer is a member, column B how often they came this month. Kavi has a gift for members who came more than 4 times.`,
      task:`In C1, count the rows where A1:A5 is <b>Member</b> and B1:B5 is more than 4.`,
      grid:{ cols:6, rows:8, data:{A1:'Member',B1:6,A2:'Guest',B2:9,A3:'Member',B3:4,A4:'Member',B4:8,A5:'Guest',B5:2} },
      target:{ cell:'C1', value:2, mustUse:['COUNTIFS'] },
      hints:[`Two rules need the function with the S.`,`Give pairs: range, rule, range, rule.`,`Try =COUNTIFS(A1:A5,"Member",B1:B5,">4").`],
      explain:`Rows 1 and 4 fit both rules. Row 2 came 9 times but is a guest, and row 3 is a member who came exactly 4 times.`, xp:22, coins:14
    },
    { id:'w8c5', title:`Boss: money still on the way`, kicker:'SUMIFS', type:'formula', boss:true,
      story:`How much does the school still have to pay? Column A has the customer, B the status, C the amount.`,
      task:`In D1, add C1:C5 where A1:A5 is <b>School</b> and B1:B5 is <b>Due</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'School',B1:'Due',C1:430,A2:'School',B2:'Paid',C2:900,A3:'Office',B3:'Due',C3:250,A4:'School',B4:'Due',C4:620,A5:'Office',B5:'Paid',C5:140} },
      target:{ cell:'D1', value:1050, mustUse:['SUMIFS'] },
      hints:[`Say it aloud: add C, where A is School, and where B is Due.`,`SUMIFS begins with the numbers to add. Then come the pairs.`,`Try =SUMIFS(C1:C5,A1:A5,"School",B1:B5,"Due").`],
      explain:`430 + 620 = 1050. This is exactly the kind of question that a manager asks in a meeting, and now it takes one cell.`, xp:28, coins:18
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w9', icon:'🧭', name:'Lookup Kingdom', tagline:'Fetch the right value',
  lesson:{
    title:`Look it up, don't type it`,
    prof:`On the bill Kavi writes only the name of the item. The price is in the price list, a few columns away. Your finger would do it like this: go down the list until you find the name, then go right to the price. <b>VLOOKUP</b> and <b>XLOOKUP</b> do exactly what your finger does, for one item or for ten thousand.`,
    words:[
      [`Lookup`, `Find a value in one place and bring back something that belongs to it.`],
      [`Key`, `The value you search for, such as an item name or a bill number. It should be there only once.`],
      [`Exact match`, `Only the same value counts. In VLOOKUP you ask for it with FALSE.`],
      [`Delimiter`, `The sign between parts of a text, such as the comma in "Pen, Bag".`]
    ],
    points:[
      `<code>=VLOOKUP("Pen",A2:C50,3,FALSE)</code>: search Pen in the <b>first</b> column of the block, bring the value from its <b>third</b> column, exact match only.`,
      `The V stands for vertical, so it goes down. <code>HLOOKUP</code> does the same along a row.`,
      `<code>=XLOOKUP("Pen",A2:A50,C2:C50,"Not in the list")</code> is newer and easier: where to search, where to fetch, and what to say if nothing is found.`,
      `<code>UPPER</code>, <code>LOWER</code> and <code>PROPER</code> change big and small letters: PEN, pen, Pen.`,
      `<code>=SPLIT(A1,", ")</code> cuts a text into several cells. <code>=TEXTJOIN(", ",TRUE,A1:A9)</code> joins cells into one text and skips the empty ones.`
    ],
    sheet:{ rows:[['Item','Shelf','Price','On the bill','Price'],['Pen','A',10,'Bag','=VLOOKUP(D2,A2:C4,3,FALSE)'],['Bag','C',650,'Pen','=XLOOKUP(D3,A2:A4,C2:C4,"Not in the list")'],['Ruler','A',15,'Glue','=XLOOKUP(D4,A2:A4,C2:C4,"Not in the list")']],
      notes:[`Bag is found in row 3. The third column of that row is 650.`, `XLOOKUP needs no column number.`, `There is no Glue, so the last part is shown.`] },
    example:`HR gets a list of 300 employee numbers and has to add the department to each. One XLOOKUP into the staff list, copied down 300 rows, replaces a whole day of copying by hand.`,
    mistakes:[
      [`Leaving out FALSE in VLOOKUP.`, `Then it looks for something near and may bring a wrong price without any error. Always write FALSE.`],
      [`Searching a price list where "Pen" stands twice.`, `Only the first one is found. Check the key with COUNTIF: every count must be 1.`],
      [`Copying the formula down without dollars: the list A2:C4 moves too.`, `Pin it: $A$2:$C$4.`]
    ],
    recap:`What do I search, where do I search, what do I bring back? VLOOKUP counts columns and needs FALSE; XLOOKUP gets two ranges.`
  },
  challenges:[
    { id:'w9c1', title:`What does the bag cost?`, kicker:'VLOOKUP', type:'formula',
      story:`A1:C3 is the price list: item, shelf and price.`,
      task:`In E1, find the price of <b>Bag</b> with VLOOKUP, exact match.`,
      grid:{ cols:6, rows:8, data:{A1:'Pen',B1:'Shelf A',C1:10,A2:'Bag',B2:'Shelf C',C2:650,A3:'Ruler',B3:'Shelf A',C3:15} },
      target:{ cell:'E1', value:650, mustUse:['VLOOKUP'] },
      hints:[`Four parts: what, where, which column, FALSE.`,`Count the columns of the block: A is 1, B is 2, C is 3.`,`Try =VLOOKUP("Bag",A1:C3,3,FALSE).`],
      explain:`Bag stands in row 2, and the third column there has 650. The 3 is a position in the block A1:C3. If somebody inserts a column, it can point to the wrong one.`, xp:20, coins:12
    },
    { id:'w9c2', title:`Along the row`, kicker:'HLOOKUP', type:'formula',
      story:`Some tables lie on their side: the days are in row 1 and the sales below them in row 2.`,
      task:`In E1, find the sales of <b>Wed</b> with HLOOKUP, exact match.`,
      grid:{ cols:6, rows:8, data:{A1:'Mon',B1:'Tue',C1:'Wed',D1:'Thu',A2:620,B2:480,C2:910,D2:350} },
      target:{ cell:'E1', value:910, mustUse:['HLOOKUP'] },
      hints:[`It works like VLOOKUP, but you count rows and not columns.`,`The sales are in the second row of the block.`,`Try =HLOOKUP("Wed",A1:D2,2,FALSE).`],
      explain:`It found Wed in the first row and went one down: 910. You will rarely build such tables yourself, but reports from others often look like this.`, xp:20, coins:12
    },
    { id:'w9c3', title:`With a polite answer`, kicker:'XLOOKUP', type:'formula',
      story:`Column A has bill numbers, column C the names of the customers. A caller asks about bill 304.`,
      task:`In E1, find the name for bill <b>304</b> with XLOOKUP. If there is none, show <b>No such bill</b>.`,
      grid:{ cols:6, rows:8, data:{A1:302,C1:'Asha',A2:303,C2:'Ravi',A3:304,C3:'Imran'} },
      target:{ cell:'E1', value:'Imran', mustUse:['XLOOKUP'] },
      hints:[`Where to search: A1:A3. Where to fetch: C1:C3.`,`304 is a number, so it has no quotes. The polite answer is text and has them.`,`Try =XLOOKUP(304,A1:A3,C1:C3,"No such bill").`],
      explain:`Imran. Change 304 to 999 and the cell says "No such bill" instead of #N/A. XLOOKUP also takes an exact match by itself and can fetch from the left.`, xp:22, coins:14
    },
    { id:'w9c4', title:`Names for the envelope`, kicker:'LOWER / UPPER / PROPER', type:'formula',
      story:`A customer typed the name with the caps key on. On an envelope it should look right.`,
      task:`In B1, write the name of A1 with one big letter at the start of each word.`,
      grid:{ cols:6, rows:8, data:{A1:'fATHIMA bEEVI'} },
      target:{ cell:'B1', value:'Fathima Beevi', mustUse:['PROPER'] },
      hints:[`UPPER makes all letters big, LOWER makes all small.`,`The third function writes text as a proper name.`,`Try =PROPER(A1).`],
      explain:`Fathima Beevi. Look at the results before you print them: PROPER makes "McDonald" into "Mcdonald".`, xp:15, coins:8
    },
    { id:'w9c5', title:`One cell, three items`, kicker:'SPLIT', type:'formula',
      story:`An order came by phone message and somebody pasted it into one cell.`,
      task:`In B1, cut A1 at each comma and space, so that every item gets its own cell.`,
      grid:{ cols:6, rows:8, data:{A1:'Pen, Ruler, Glue'} },
      target:{ cell:'B1', spill:['Pen','Ruler','Glue'], mustUse:['SPLIT'] },
      hints:[`The function needs the text and the sign between the items.`,`The sign is a comma followed by a space, in quotes: ", ".`,`Try =SPLIT(A1,", ").`],
      explain:`Pen, Ruler and Glue spill into B1, C1 and D1. Now each of them can be counted or looked up.`, xp:18, coins:10
    },
    { id:'w9c6', title:`Boss: a shopping list in one line`, kicker:'TEXTJOIN', type:'formula', boss:true,
      story:`Kavi wants to send the order to the supplier as one line of text. One cell of the list is empty.`,
      task:`In D1, join A1:A4 with a comma and a space, and skip the empty cell.`,
      grid:{ cols:6, rows:8, data:{A1:'Pen',A2:'Bag',A4:'Glue'} },
      target:{ cell:'D1', value:'Pen, Bag, Glue', mustUse:['TEXTJOIN'] },
      hints:[`Three parts: the sign between, whether to skip empty cells, the range.`,`TRUE means: yes, skip the empty ones.`,`Try =TEXTJOIN(", ",TRUE,A1:A4).`],
      explain:`Pen, Bag, Glue. With FALSE you would see "Pen, Bag, , Glue", because the empty cell would also get its comma.`, xp:22, coins:14
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w10', icon:'🛠', name:'Error Handling', tagline:'Expect the problem',
  lesson:{
    title:`When something is missing`,
    prof:`On a new sheet the average per bill shows #DIV/0! until the first bill comes. Nothing is broken, the data just isn't there yet. For such <b>expected</b> gaps you can tell the formula what to show instead. But take care: hiding an error that you did <b>not</b> expect is like switching off the smoke alarm.`,
    words:[
      [`Fallback`, `What is shown instead of an error, for example "No bills yet".`],
      [`IS function`, `A function that only checks and answers TRUE or FALSE: ISNUMBER, ISERROR, ISNA.`],
      [`Input`, `A value that a formula gets from somebody, and that can be wrong.`]
    ],
    points:[
      `<code>=IFERROR(A2/B2,"No bills yet")</code> shows the result, or the fallback if there is <b>any</b> error.`,
      `<code>=IFNA(VLOOKUP(…),"New item")</code> reacts only to <b>#N/A</b>, "not found". All other errors stay visible, and that is good.`,
      `<code>=ISERROR(A2/B2)</code> answers TRUE or FALSE and changes nothing. Use it to count or colour the problems.`,
      `<code>=ISNA(…)</code> is the same question, only for "not found".`,
      `<code>=ISNUMBER(A2)</code> checks the input before you calculate. The text "12 pcs" gives FALSE.`,
      `Prefer a word or an empty text as a fallback. A 0 looks like a real result and pulls averages down.`
    ],
    sheet:{ rows:[['Sales','Bills','Per bill','Is A a number?'],[1200,4,'=IFERROR(A2/B2,"No bills yet")','=ISNUMBER(A2)'],[0,0,'=IFERROR(A3/B3,"No bills yet")','=ISNUMBER(A3)'],['12 pcs',3,'=IFERROR(A4/B4,"No bills yet")','=ISNUMBER(A4)']],
      notes:[`No error, so the normal result 300 is shown.`, `0 / 0 is an error, and the fallback fits.`, `Careful! Here the fallback is <b>wrong</b>: there are 3 bills, but the sales are text. IFERROR hides that. The last column shows it.`] },
    example:`A bank checks a list of new accounts. In a helper column stands <code>=ISNUMBER(C2)</code> for the postcode. A filter on FALSE shows the eleven rows that need a phone call.`,
    mistakes:[
      [`Putting IFERROR around everything from the beginning.`, `First make the formula work without it. Add it only for a gap that you can name.`],
      [`Using 0 as the fallback of a price lookup.`, `Then a new item is sold for free. Show "New item" instead.`]
    ],
    recap:`IFERROR catches everything, IFNA only "not found", and the IS functions just answer yes or no. Hide only what you expect.`
  },
  challenges:[
    { id:'w10c1', title:`Before the first customer`, kicker:'IFERROR', type:'formula',
      story:`At 9 in the morning there are no sales and no bills. The cell for sales per bill should not frighten anybody.`,
      task:`In C2, divide A2 by B2. If there is an error, show <b>No bills yet</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'Sales',B1:'Bills',C1:'Per bill',A2:0,B2:0} },
      target:{ cell:'C2', value:'No bills yet', mustUse:['IFERROR'] },
      hints:[`First think of the calculation alone: A2/B2.`,`Put it into IFERROR. The second part is the text to show.`,`Try =IFERROR(A2/B2,"No bills yet").`],
      explain:`Type 500 in A2 and 4 in B2: the cell shows 125 by itself. The fallback only appears while it is needed.`, xp:18, coins:10
    },
    { id:'w10c2', title:`Only tell me`, kicker:'ISERROR', type:'formula',
      story:`Kavi doesn't want to hide the problem, but to find it. A second column should say TRUE where a calculation fails.`,
      task:`In D2, check whether A2/B2 gives an error.`,
      grid:{ cols:6, rows:8, data:{A2:750, B2:0} },
      target:{ cell:'D2', value:true, mustUse:['ISERROR'] },
      hints:[`The function starts with IS and asks a yes or no question.`,`The calculation goes into its brackets.`,`Try =ISERROR(A2/B2).`],
      explain:`TRUE: nobody can divide by 0. In a long list you would now filter on TRUE and repair only those rows.`, xp:18, coins:10
    },
    { id:'w10c3', title:`A new item`, kicker:'IFNA', type:'formula',
      story:`The supplier sent "Compass", but it is not in the price list yet. That is a normal thing and needs a friendly answer.`,
      task:`In C1, look up <b>Compass</b> in A1:B2 (price in column 2, exact match). If it isn't found, show <b>New item</b>. Use IFNA and VLOOKUP.`,
      grid:{ cols:6, rows:8, data:{A1:'Glue',B1:35,A2:'Tape',B2:20} },
      target:{ cell:'C1', value:'New item', mustUse:['IFNA','VLOOKUP'] },
      hints:[`Write the lookup first: VLOOKUP("Compass",A1:B2,2,FALSE).`,`IFNA goes around it. Its second part is the friendly answer.`,`Try =IFNA(VLOOKUP("Compass",A1:B2,2,FALSE),"New item").`],
      explain:`Compass is missing, so "New item" appears. If the price list itself were deleted, you would still see #REF!. With IFERROR that disaster would also be called "New item".`, xp:22, coins:14
    },
    { id:'w10c4', title:`Is it missing?`, kicker:'ISNA', type:'formula',
      story:`Now the other item from the delivery: "Glue". Is it missing in the price list?`,
      task:`In D1, use ISNA to check whether the VLOOKUP for <b>Glue</b> in A1:B2 finds nothing.`,
      grid:{ cols:6, rows:8, data:{A1:'Glue',B1:35,A2:'Tape',B2:20} },
      target:{ cell:'D1', value:false, mustUse:['ISNA','VLOOKUP'] },
      hints:[`Take the lookup from the last task, with another word.`,`ISNA goes around it and has only one part.`,`Try =ISNA(VLOOKUP("Glue",A1:B2,2,FALSE)).`],
      explain:`FALSE means: it is not missing, Glue was found. Read IS functions as a question, then TRUE and FALSE are clear. This trick compares two lists: which of our items does the supplier not have?`, xp:20, coins:12
    },
    { id:'w10c5', title:`Boss: a formula for real life`, kicker:'ISNUMBER + IFERROR', type:'formula', boss:true,
      story:`Meena types sales in A2 and bills in B2. Sometimes she types a word, and sometimes there are no bills. Each case should get its own message.`,
      task:`In C2: if A2 is not a number, show <b>Check sales</b>. If it is, show A2/B2, and <b>No bills yet</b> if that gives an error.`,
      grid:{ cols:6, rows:8, data:{A1:'Sales',B1:'Bills',C1:'Per bill',A2:900,B2:0} },
      target:{ cell:'C2', value:'No bills yet', mustUse:['IF','ISNUMBER','IFERROR'] },
      hints:[`The outer shell asks about the input: IF(ISNUMBER(A2), … ,"Check sales").`,`In the middle stands the calculation with its fallback: IFERROR(A2/B2,"No bills yet").`,`Try =IF(ISNUMBER(A2),IFERROR(A2/B2,"No bills yet"),"Check sales").`],
      explain:`Try all three cases: 900 and 0, 900 and 3, the word "many". Three inputs, three clear answers. The reader knows at once whether something is missing or wrong.`, xp:30, coins:20
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w11', icon:'🚀', name:'Advanced Formulas', tagline:'One formula, a whole report',
  lesson:{
    title:`A formula that writes a table`,
    prof:`So far one formula gave one answer. The functions of this world give back whole <b>tables</b>: all orders from the north, or one line per region with its total. FILTER picks rows. QUERY picks, groups and sorts, in a language that is very close to <b>SQL</b>. So everything you learn here helps you with databases too.`,
    words:[
      [`Spill`, `The result needs more than one cell and fills the cells to the right and below.`],
      [`Query`, `A question to a table, written in a fixed order: SELECT, WHERE, GROUP BY, ORDER BY.`],
      [`Group by`, `Put all rows with the same value together and make one line of them.`],
      [`Indirect reference`, `An address that is stored as text and turned into a real one.`]
    ],
    points:[
      `<code>=MAXIFS(B2:B9,A2:A9,"North")</code> and <code>MINIFS</code>: the largest and smallest number among the rows that fit. Like SUMIFS, the numbers come first.`,
      `<code>=COUNTUNIQUE(A2:A9)</code> counts how many <b>different</b> values there are.`,
      `<code>=FILTER(A2:C9,B2:B9="North",C2:C9&gt;500)</code> gives back all rows that fit every rule. The original stays as it is.`,
      `<code>=QUERY(A1:C9,"SELECT B, SUM(C) GROUP BY B",1)</code> makes a summary. The letters are columns, and the 1 says that there is one heading row.`,
      `<code>=IMPORTRANGE("link","A1:C6")</code> reads a range from <b>another file</b>. The real one asks once for permission. This page has a practice file: <button class="btn btn-ghost btn-sm" onclick="copyDemoImportUrl()">📋 Copy demo link</button>`,
      `<code>=INDIRECT("B2")</code> makes an address from text. <code>=ADDRESS(2,3)</code> does the opposite: row 2, column 3 is the text $C$2.`
    ],
    sheet:{ rows:[['Region','Sales','Written once','spilled'],['North',400,'=QUERY(A1:B5,"SELECT A, SUM(B) GROUP BY A",1)',''],['South',250,'',''],['North',600,'',''],['East',500,'','']],
      notes:[`The only formula is in <b>C2</b>. It filled eight cells: a heading and three regions, each with its sum.`, `North has two rows: 400 + 600 = 1000. The regions come in the order of the alphabet.`] },
    example:`A sales manager keeps one sheet with 20,000 orders. A second tab has one line: <code>=QUERY(Orders!A:F,"SELECT C, SUM(F) WHERE D = 'Paid' GROUP BY C ORDER BY SUM(F) DESC",1)</code>. It is the ranking of the regions, and it is always up to date.`,
    mistakes:[
      [`Using double quotes for a word inside a QUERY: "WHERE A = "North"".`, `The text ends too early. Use single quotes inside: "WHERE A = 'North'".`],
      [`FILTER with ranges of different length.`, `The rows and all rules need the same first and last row.`],
      [`Writing INDIRECT everywhere.`, `When you insert a column, an address written as text doesn't move. Use it only if you really need it.`]
    ],
    recap:`MAXIFS for one number, FILTER for the rows that fit, QUERY for a summary. The result spills, so leave room below and to the right.`
  },
  challenges:[
    { id:'w11c1', title:`Best day in Madurai`, kicker:'MAXIFS', type:'formula',
      story:`Kavi's family has shops in two cities. Column A has the city, column B the sales of a day.`,
      task:`In D1, find the largest number in B1:B5 where A1:A5 is <b>Madurai</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'Madurai',B1:420,A2:'Theni',B2:980,A3:'Madurai',B3:730,A4:'Theni',B4:310,A5:'Madurai',B5:560} },
      target:{ cell:'D1', value:730, mustUse:['MAXIFS'] },
      hints:[`MAX with a rule.`,`First the numbers, then the pair of range and word, as in SUMIFS.`,`Try =MAXIFS(B1:B5,A1:A5,"Madurai").`],
      explain:`730. The largest number of all is 980, but that belongs to Theni.`, xp:20, coins:12
    },
    { id:'w11c2', title:`Worst day in Theni`, kicker:'MINIFS', type:'formula',
      story:`The same list, the opposite question.`,
      task:`In D1, find the smallest number in B1:B5 where A1:A5 is <b>Theni</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'Madurai',B1:120,A2:'Theni',B2:980,A3:'Madurai',B3:730,A4:'Theni',B4:310,A5:'Madurai',B5:560} },
      target:{ cell:'D1', value:310, mustUse:['MINIFS'] },
      hints:[`It is built like MAXIFS.`,`Only the name of the function and the city change.`,`Try =MINIFS(B1:B5,A1:A5,"Theni").`],
      explain:`310, the smaller one of 980 and 310. The 120 is from Madurai and doesn't count.`, xp:20, coins:12
    },
    { id:'w11c3', title:`People, not visits`, kicker:'COUNTUNIQUE', type:'formula',
      story:`Six visits today, but some people came twice. How many different people were there?`,
      task:`In B1, count the different names in A1:A6.`,
      grid:{ cols:6, rows:8, data:{A1:'Asha',A2:'Ravi',A3:'Asha',A4:'Imran',A5:'Asha',A6:'Ravi'} },
      target:{ cell:'B1', value:3, mustUse:['COUNTUNIQUE'] },
      hints:[`COUNTA would say 6. You want every name only once.`,`The name of the function is COUNT and UNIQUE together.`,`Try =COUNTUNIQUE(A1:A6).`],
      explain:`3 people: Asha, Ravi and Imran. "Visits or visitors?" is a question to ask before every report, because the two numbers can be very different. In SQL it is COUNT(DISTINCT name).`, xp:18, coins:10
    },
    { id:'w11c4', title:`Big orders from Madurai`, kicker:'FILTER', type:'formula',
      story:`Kavi wants to thank the customers in Madurai with orders above ₹500, and needs the full rows.`,
      task:`In E1, show the rows of A1:C5 where B1:B5 is <b>Madurai</b> and C1:C5 is more than 500.`,
      grid:{ cols:7, rows:8, data:{A1:'Asha',B1:'Madurai',C1:640,A2:'Ravi',B2:'Theni',C2:900,A3:'Imran',B3:'Madurai',C3:310,A4:'Devi',B4:'Madurai',C4:875,A5:'Sam',B5:'Theni',C5:120} },
      target:{ cell:'E1', spillRows:[['Asha','Madurai',640],['Devi','Madurai',875]], mustUse:['FILTER'] },
      hints:[`First say what comes back: the whole block A1:C5.`,`Then write one rule after the other, with commas.`,`Try =FILTER(A1:C5,B1:B5="Madurai",C1:C5>500).`],
      explain:`Asha and Devi fit both rules. The filter from the toolbar hides rows; this one makes a new table and leaves the list alone.`, xp:24, coins:15
    },
    { id:'w11c5', title:`Ask the table`, kicker:'QUERY — SELECT/WHERE', type:'formula',
      story:`For a poster Kavi needs only the item and the price, and only things below ₹50.`,
      task:`In F1, query A1:C4: take the columns <b>B</b> and <b>C</b> where <b>C is less than 50</b>. There is one heading row.`,
      grid:{ cols:7, rows:8, data:{A1:'Code',B1:'Item',C1:'Price',A2:'P1',B2:'Pen',C2:10,A3:'B7',B3:'Bag',C3:650,A4:'G2',B4:'Glue',C4:35} },
      target:{ cell:'F1', spillRows:[['Item','Price'],['Pen',10],['Glue',35]], mustUse:['QUERY'] },
      hints:[`Three parts: the table, the question in quotes, the number of heading rows.`,`The question starts with SELECT B, C and goes on with WHERE.`,`Try =QUERY(A1:C4,"SELECT B, C WHERE C < 50",1).`],
      explain:`SELECT chooses columns, WHERE chooses rows. In a database you would write SELECT item, price FROM products WHERE price < 50. Only the names are different.`, xp:26, coins:16
    },
    { id:'w11c6', title:`One line per city`, kicker:'QUERY — GROUP BY', type:'formula',
      story:`Now the summary: how much did each city sell?`,
      task:`In F1, query A1:C4: take <b>B</b> and the <b>sum of C</b>, grouped by <b>B</b>. There is one heading row.`,
      grid:{ cols:7, rows:8, data:{A1:'Bill',B1:'City',C1:'Sales',A2:'B1',B2:'Madurai',C2:640,A3:'B2',B3:'Theni',C3:900,A4:'B3',B4:'Madurai',C4:310} },
      target:{ cell:'F1', spillRows:[['City','sum Sales'],['Madurai',950],['Theni',900]], mustUse:['QUERY','GROUP BY'] },
      hints:[`GROUP BY makes one line of all rows with the same city.`,`The column that is not grouped needs a calculation: SUM(C).`,`Try =QUERY(A1:C4,"SELECT B, SUM(C) GROUP BY B",1).`],
      explain:`Madurai: 640 + 310 = 950. Every column after SELECT is either in GROUP BY or inside a calculation. SQL has the same rule, and interviewers like to ask about it.`, xp:28, coins:18
    },
    { id:'w11c6i', title:`From another file`, kicker:'IMPORTRANGE', type:'formula',
      story:`The other shop keeps its own file. Kavi wants to see its numbers here, without asking for a photo every evening.`,
      task:`In D1, read <b>A1:C3</b> from the practice file with IMPORTRANGE. Get its link here: <button class="btn btn-ghost btn-sm" onclick="copyDemoImportUrl()">📋 Copy demo link</button>`,
      grid:{ cols:6, rows:8, data:{} },
      target:{ cell:'D1', spillRows:[['City','Item','Sales'],['Karur','Pen',420],['Salem','Bag',260]], mustUse:['IMPORTRANGE'] },
      hints:[`Two parts, both in quotes: the link and the range.`,`Tap "Copy demo link", start with =IMPORTRANGE(" and paste the link.`,`Try =IMPORTRANGE("https://docs.google.com/spreadsheets/d/GETHUCODE-PRACTICE-FILE/edit","A1:C3")`],
      explain:`Three rows from another file. In the real Google Sheets the cell first shows #REF! with a button "Allow access". Press it once, and from then on the numbers follow the other file.`, xp:22, coins:14
    },
    { id:'w11c7', title:`Boss: the address is in a cell`, kicker:'INDIRECT + ADDRESS', type:'formula', boss:true,
      story:`Kavi writes in A1 which cell to look at. Today it says B3, tomorrow perhaps B4.`,
      task:`In D1, show the value of the cell whose address is written in A1.`,
      grid:{ cols:6, rows:8, data:{A1:'B3', B2:120, B3:77, B4:45} },
      target:{ cell:'D1', value:77, mustUse:['INDIRECT'] },
      hints:[`=A1 would only show the text B3.`,`One function turns text into a real address.`,`Try =INDIRECT(A1).`],
      explain:`INDIRECT reads "B3" in A1, goes to B3 and finds 77. Type B4 in A1 and you get 45. With tab names it works too: =INDIRECT(A1&"!B2") reads from the month that is written in A1.`, xp:26, coins:16
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w12', icon:'🥋', name:'Regex Dojo', tagline:'Describe the shape of a text',
  lesson:{
    title:`The shape of a phone number`,
    prof:`Kavi asked 200 people for their phone number and got everything: spaces, names, nine digits. You can't compare each cell with a correct number, because all are different. But they have the same <b>shape</b>: ten digits and nothing else. A regex describes a shape, and the sheet checks every cell against it.`,
    words:[
      [`Regex`, `Short for regular expression: a pattern that describes a text.`],
      [`Digit`, `One of the signs 0 to 9. In a regex it is written \\d.`],
      [`Quantifier`, `Says how often: + is one or more, {10} is exactly ten times.`],
      [`Anchor`, `^ is the start of the text and $ is the end. They stop extra signs from slipping in.`]
    ],
    points:[
      `<code>\\d</code> is one digit, <code>[A-Z]</code> one big letter, <code>[a-z]</code> one small letter, <code>.</code> any one sign.`,
      `<code>+</code> one or more, <code>*</code> none or more, <code>?</code> none or one, <code>{4}</code> exactly four.`,
      `<code>^</code> and <code>$</code> make the pattern fit the <b>whole</b> text. Without them it is enough if the shape is somewhere inside.`,
      `<code>=REGEXMATCH(A2,"^\\d{10}$")</code> checks and answers TRUE or FALSE.`,
      `<code>=REGEXEXTRACT(A2,"\\d+")</code> brings back the first part that fits.`,
      `<code>=REGEXREPLACE(A2,"\\D","")</code> replaces <b>every</b> part that fits. \\D means "not a digit", so this keeps only the digits.`,
      `Read a pattern piece by piece: <code>^[A-Z]{2}\\d{4}$</code> is start, two big letters, four digits, end.`
    ],
    sheet:{ rows:[['Typed','Ten digits?','Only the digits'],['9812345670','=REGEXMATCH(A2,"^\\d{10}$")','=REGEXREPLACE(A2,"\\D","")'],['98123 45670','=REGEXMATCH(A3,"^\\d{10}$")','=REGEXREPLACE(A3,"\\D","")'],['981234567','=REGEXMATCH(A4,"^\\d{10}$")','=REGEXREPLACE(A4,"\\D","")']],
      notes:[`Ten digits from start to end.`, `The space breaks the shape. The last column repairs it.`, `Nine digits. No formula can repair that; somebody has to ask again.`] },
    example:`A courier company gets addresses in one long text. <code>=REGEXEXTRACT(A2,"\\d{6}")</code> finds the six digits of the PIN code, wherever they stand.`,
    mistakes:[
      [`Checking a phone number with only \\d{10}.`, `Twelve digits fit too, because ten of them are inside. Add ^ and $.`],
      [`Checking a real number. Google Sheets wants <b>text</b> here and shows #VALUE! for the number 40718.`, `Add an empty text to turn it into text: =REGEXMATCH(A1&"","^\\d+$"). This page accepts both.`],
      [`Writing a dot and meaning a real dot.`, `A dot stands for any sign. Write \\. for a real one.`]
    ],
    recap:`Which signs, how many, and from start to end? MATCH checks, EXTRACT brings, REPLACE changes.`
  },
  challenges:[
    { id:'w12c1', title:`Only digits?`, kicker:'REGEXMATCH + anchors', type:'formula',
      story:`A1 should be a customer number. It may have any length, but only digits.`,
      task:`In B1, check that A1 has digits and nothing else, from start to end.`,
      grid:{ cols:6, rows:8, data:{A1:'40718'} },
      target:{ cell:'B1', value:true, mustUse:['REGEXMATCH'] },
      hints:[`One or more digits is \\d+.`,`^ before it and $ after it make it count for the whole text.`,`Try =REGEXMATCH(A1,"^\\d+$").`],
      explain:`TRUE. Without ^ and $ the text "No. 40718 (old)" would also pass, because there are digits inside.`, xp:20, coins:12
    },
    { id:'w12c2', title:`Get the number out`, kicker:'REGEXEXTRACT', type:'formula',
      story:`The label on a box says more than Kavi needs. Only the bill number is important.`,
      task:`In B1, take the digits out of A1.`,
      grid:{ cols:6, rows:8, data:{A1:'Bill-7305 / shop'} },
      target:{ cell:'B1', value:'7305', mustUse:['REGEXEXTRACT'] },
      hints:[`The words around it don't matter. Describe only what you want.`,`You want one or more digits.`,`Try =REGEXEXTRACT(A1,"\\d+").`],
      explain:`It finds the first run of digits: 7305. The result is <b>text</b>. To calculate with it, write =VALUE(REGEXEXTRACT(A1,"\\d+")).`, xp:20, coins:12
    },
    { id:'w12c3', title:`Only letters?`, kicker:'Character classes', type:'formula',
      story:`Two customers typed their phone number into the field for the name.`,
      task:`In B1, check that A1 has only letters, big or small, from start to end.`,
      grid:{ cols:6, rows:8, data:{A1:'Fathima'} },
      target:{ cell:'B1', value:true, mustUse:['REGEXMATCH'] },
      hints:[`Square brackets list the signs that are allowed.`,`[A-Za-z] is one letter. You need one or more of them.`,`Try =REGEXMATCH(A1,"^[A-Za-z]+$").`],
      explain:`TRUE. But think of real names: "Anbu Selvan" has a space and "O'Neil" a sign, and நிலா is not in A to Z at all. A rule that is too strict sends away real customers.`, xp:22, coins:13
    },
    { id:'w12c4', title:`Hide the number`, kicker:'REGEXREPLACE', type:'formula',
      story:`Kavi wants to show the list to a friend, but the phone numbers belong to the customers.`,
      task:`In B1, replace every digit of A1 with <b>#</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'98765 43210'} },
      target:{ cell:'B1', value:'##### #####', mustUse:['REGEXREPLACE'] },
      hints:[`Three parts: the text, what to find, what to write instead.`,`One digit is \\d. All of them are replaced, one by one.`,`Try =REGEXREPLACE(A1,"\\d","#").`],
      explain:`Ten digits became ten #, and the space stayed. With \\d+ each group would become only one #. Before you share data, always ask who is in it.`, xp:22, coins:13
    },
    { id:'w12c5', title:`Boss: a real product code?`, kicker:'Regex + IF', type:'formula', boss:true,
      story:`All product codes have two big letters and four digits, such as PN0042. Typing mistakes should be found at once.`,
      task:`In B1, show <b>OK</b> if A1 has exactly this shape, otherwise <b>Check</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'PN0042'} },
      target:{ cell:'B1', value:'OK', mustUse:['IF','REGEXMATCH'] },
      hints:[`Translate it piece by piece: start, two big letters, four digits, end.`,`Exactly two is {2}, exactly four is {4}. The result goes into IF.`,`Try =IF(REGEXMATCH(A1,"^[A-Z]{2}\\d{4}$"),"OK","Check").`],
      explain:`PN0042 fits. Test it with PN042, pn0042 and PN00421: all three should say Check. A pattern is only finished when you have tested what it must <b>refuse</b>.`, xp:32, coins:22
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w13', icon:'✂', name:'Text & Date Functions', tagline:'Cut texts, count days',
  lesson:{
    title:`Cut a text, count the days`,
    prof:`A bill number like <b>MDU-2026-118</b> says three things: the city, the year and the number. People see that at once. A formula has to be told where to cut. And dates have a secret that explains many strange results: for the sheet, a date is just <b>a number of days</b>. That is why you can subtract two dates.`,
    words:[
      [`Character`, `One sign in a text. Letters, digits, spaces and dashes all count.`],
      [`Position`, `The place of a character, counted from 1 on the left.`],
      [`Date serial number`, `The days since 30 December 1899. 1 January 2026 is 46023.`],
      [`Absolute value`, `A number without its minus sign. Not related to the $ of absolute references.`]
    ],
    points:[
      `<code>LEFT(A1,3)</code> takes 3 characters from the start, <code>RIGHT(A1,3)</code> from the end, <code>MID(A1,5,4)</code> takes 4 beginning at position 5.`,
      `<code>LEN(A1)</code> counts the characters. It finds spaces that you can't see.`,
      `<code>TRIM(A1)</code> removes spaces at both ends and leaves only one between words.`,
      `<code>FIND("-",A1)</code> tells the position of the first dash. Give the answer to LEFT or MID when the length is different in every row.`,
      `<code>=B1-A1</code> with two dates gives the days between them. <code>DATEDIF(A1,B1,"M")</code> gives whole months, "Y" whole years, "D" days.`,
      `<code>YEAR(A1)</code>, <code>MONTH(A1)</code>, <code>DAY(A1)</code> take a date apart, and <code>DATE(2026,12,31)</code> builds one.`,
      `<code>ROUND(A1,2)</code> rounds to 2 decimals. <code>ABS(A1)</code> takes the minus sign away.`
    ],
    sheet:{ rows:[['Bill','City','Year','Number'],['MDU-2026-118','=LEFT(A2,3)','=MID(A2,5,4)','=RIGHT(A2,3)'],['MDU-2026-9','=LEFT(A3,3)','=MID(A3,5,4)','=RIGHT(A3,3)'],['Characters','=LEN(A2)','=LEN(A3)','']],
      notes:[`Position 5 is the 2 of 2026, right after the first dash.`, `City and year are right, but the last three characters are "6-9". The number is shorter here, so counting from the end goes wrong. Then you need FIND.`, `LEN shows why: 12 characters above, only 10 below.`] },
    example:`HR has the day on which everybody started. <code>=DATEDIF(B2,TODAY(),"Y")</code> shows the full years for the anniversary list, and it is right again every morning.`,
    mistakes:[
      [`Two names look the same, but the lookup finds nothing.`, `Compare them with LEN. Often one has a space at the end. TRIM repairs it.`],
      [`A date shows as 46023.`, `Nothing is lost. Set the format of the cell to Date.`],
      [`Calculating with the result of LEFT or MID.`, `It is text, also when it looks like a number. Put VALUE( ) around it.`]
    ],
    recap:`LEFT, MID and RIGHT cut, FIND tells where, TRIM cleans, and dates are days that you can subtract.`
  },
  challenges:[
    { id:'w13c1', title:`Which city is it?`, kicker:'LEFT', type:'formula',
      story:`Every bill number starts with a short name of the city in three letters.`,
      task:`In B1, take the first 3 characters of A1.`,
      grid:{ cols:6, rows:8, data:{A1:'THN-2026-044'} },
      target:{ cell:'B1', value:'THN', mustUse:['LEFT'] },
      hints:[`The start of a text is on the left.`,`Two parts: the cell and how many characters.`,`Try =LEFT(A1,3).`],
      explain:`THN for Theni. Now SUMIFS or a pivot table can group the bills by city, although nobody ever typed the city in its own column.`, xp:16, coins:9
    },
    { id:'w13c2', title:`The last four`, kicker:'RIGHT', type:'formula',
      story:`On the phone Kavi asks only for the last four digits of the mobile number. That is enough to find a customer, and nobody in the queue hears the rest.`,
      task:`In B1, take the last 4 characters of A1.`,
      grid:{ cols:6, rows:8, data:{A1:'98765 43210'} },
      target:{ cell:'B1', value:'3210', mustUse:['RIGHT'] },
      hints:[`The end of a text is on the right.`,`It is built like LEFT.`,`Try =RIGHT(A1,4).`],
      explain:`3210. It is text, and that is good here: as a number, 0321 would lose its zero.`, xp:16, coins:9
    },
    { id:'w13c3', title:`From the middle`, kicker:'MID', type:'formula',
      story:`Kavi wants to compare years. The year stands in the middle of the bill number.`,
      task:`In B1, take 4 characters of A1, beginning at position 5.`,
      grid:{ cols:6, rows:8, data:{A1:'THN-2026-044'} },
      target:{ cell:'B1', value:'2026', mustUse:['MID'] },
      hints:[`MID has three parts: the cell, where to begin, how many.`,`Count from 1: T, H, N, dash, and then the 2 is number 5.`,`Try =MID(A1,5,4).`],
      explain:`2026. The dash is a character too. Forgetting to count it is the usual mistake.`, xp:18, coins:10
    },
    { id:'w13c4', title:`Spaces that nobody sees`, kicker:'TRIM', type:'formula',
      story:`A name was copied from a chat. It looks fine, but the lookup says that this customer doesn't exist.`,
      task:`In B1, clean the spaces of A1.`,
      grid:{ cols:6, rows:8, data:{A1:'  Imran    Ali '} },
      target:{ cell:'B1', value:'Imran Ali', mustUse:['TRIM'] },
      hints:[`There are spaces before, after, and too many in the middle.`,`One function cuts all of them down.`,`Try =TRIM(A1).`],
      explain:`Imran Ali, with one space. Cleaning comes <b>before</b> every lookup and every count. Text from websites can have a special space that TRIM leaves there; SUBSTITUTE(A1,CHAR(160)," ") removes that one.`, xp:16, coins:9
    },
    { id:'w13c5', title:`Everything before the @`, kicker:'FIND + LEFT', type:'formula',
      story:`The part before the @ will be the user name. It has a different length in every row, so you can't simply count to 10.`,
      task:`In B1, take the part of A1 before the <b>@</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'devi.shop@example.com'} },
      target:{ cell:'B1', value:'devi.shop', mustUse:['LEFT','FIND'] },
      hints:[`FIND("@",A1) tells you where the @ stands.`,`The @ itself must not come along, so take one character less.`,`Try =LEFT(A1,FIND("@",A1)-1).`],
      explain:`The @ is at position 10, so LEFT takes 9 characters. The formula measures every row for itself, and that is why it can be copied down.`, xp:24, coins:15
    },
    { id:'w13c6', title:`How long have they waited?`, kicker:'DATEDIF', type:'formula',
      story:`A bill was written on the date in A1 and paid on the date in B1.`,
      task:`In C1, use DATEDIF to count the <b>days</b> between them.`,
      grid:{ cols:6, rows:8, data:{A1:'2026-11-20', B1:'2026-12-08'} },
      target:{ cell:'C1', value:18, mustUse:['DATEDIF'] },
      hints:[`Three parts: start, end, unit.`,`The unit for days is "D". The earlier date comes first.`,`Try =DATEDIF(A1,B1,"D").`],
      explain:`18 days: 10 until the end of November and 8 in December. =B1-A1 gives the same. DATEDIF is needed for whole months and years, for example an age.`, xp:22, coins:13
    },
    { id:'w13c7', title:`Boss: a clean difference`, kicker:'ROUND + ABS', type:'formula', boss:true,
      story:`In the evening Kavi compares the cash box with the bills. The difference is −37.4567. For the notebook, only the size matters, with two decimals.`,
      task:`In B1, show A1 without its minus sign, rounded to 2 decimals.`,
      grid:{ cols:6, rows:8, data:{A1:-37.4567} },
      target:{ cell:'B1', value:37.46, mustUse:['ROUND','ABS'] },
      hints:[`Two steps: first ABS, then ROUND around it.`,`ROUND needs a second part: how many decimals.`,`Try =ROUND(ABS(A1),2).`],
      explain:`37.46. ROUND changes the number itself. The buttons for decimals only change how it looks, and the sheet still calculates with 37.4567.`, xp:28, coins:18
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w14', icon:'🎯', name:'INDEX / MATCH & Sorting', tagline:'Look in any direction',
  lesson:{
    title:`Two small steps beat one big one`,
    prof:`VLOOKUP has a weakness: it can only bring something from the <b>right</b> side. If the price stands left of the name, it is helpless. The older and stronger way has two steps, like finding a seat in a train. MATCH tells you the <b>number</b> of the seat, and INDEX goes to that number and looks who sits there.`,
    words:[
      [`Position in a range`, `The how-manyth cell it is, counted from the start of the range, not from row 1 of the sheet.`],
      [`Return range`, `The cells from which the answer comes.`],
      [`Sort by formula`, `SORT makes a new, ordered table and leaves the old one alone.`]
    ],
    points:[
      `<code>=MATCH("Bag",B2:B9,0)</code> gives the position of Bag in the range. The 0 means exact match.`,
      `<code>=INDEX(A2:A9,3)</code> gives the value of the third cell in the range.`,
      `Together: <code>=INDEX(A2:A9,MATCH("Bag",B2:B9,0))</code>. Read it from the inside: where is Bag? Bring me that cell from A.`,
      `Both ranges must start in the <b>same row</b>, or you get the value of a neighbour.`,
      `<code>=SORT(A2:B9,2,FALSE)</code> orders the table by its second column, largest first. TRUE means smallest first.`,
      `<code>=CHOOSE(2,"Low","Middle","High")</code> takes the second option. <code>=SWITCH(A1,"P","Pen","B","Bag","?")</code> translates short codes.`,
      `Why learn it when there is XLOOKUP? Because many offices still have an Excel without XLOOKUP, and because old files are full of it.`
    ],
    sheet:{ rows:[['Price','Item','Question','Answer'],[10,'Pen','Position of Bag','=MATCH("Bag",B2:B4,0)'],[650,'Bag','Second price','=INDEX(A2:A4,2)'],[15,'Ruler','Price of Bag','=INDEX(A2:A4,MATCH("Bag",B2:B4,0))']],
      notes:[`Bag is in row 3 of the sheet, but it is the <b>second</b> cell of B2:B4.`, `The second cell of A2:A4 is 650.`, `Both steps in one formula. The price is left of the name, and that is no problem.`] },
    example:`A hotel has the room number in the last column of its booking file and wants to find it by the guest's name in a middle column, or the other way round. INDEX and MATCH work in both directions.`,
    mistakes:[
      [`Leaving out the 0 in MATCH.`, `Then it expects a sorted list and may give a wrong position without an error.`],
      [`INDEX(A1:A9, …) with MATCH(…, B2:B9, 0).`, `One range starts a row earlier, so the answer is one row off. Compare the first row of both.`]
    ],
    recap:`MATCH finds where, INDEX brings what. Same first row for both ranges, and a 0 at the end of MATCH.`
  },
  challenges:[
    { id:'w14c1', title:`Which place in the queue?`, kicker:'MATCH', type:'formula',
      story:`Five customers wait for their school books. Devi calls and asks how long it will take.`,
      task:`In C1, find the position of <b>Devi</b> in A1:A5.`,
      grid:{ cols:6, rows:8, data:{A1:'Asha',A2:'Ravi',A3:'Imran',A4:'Devi',A5:'Sam'} },
      target:{ cell:'C1', value:4, mustUse:['MATCH'] },
      hints:[`The answer is a number, not a name.`,`What do I search, where, and 0 for an exact match.`,`Try =MATCH("Devi",A1:A5,0).`],
      explain:`She is number 4. If the range started at A2, the answer would be 3: positions are counted inside the range.`, xp:20, coins:12
    },
    { id:'w14c2', title:`Who is next?`, kicker:'INDEX', type:'formula',
      story:`Two people have been served. Who is number 3?`,
      task:`In C1, bring the third value of A1:A5.`,
      grid:{ cols:6, rows:8, data:{A1:'Asha',A2:'Ravi',A3:'Imran',A4:'Devi',A5:'Sam'} },
      target:{ cell:'C1', value:'Imran', mustUse:['INDEX'] },
      hints:[`This is MATCH turned around: you know the position and want the value.`,`Two parts: the range and the position.`,`Try =INDEX(A1:A5,3).`],
      explain:`Imran. INDEX alone looks boring, because you had to know the 3. It becomes strong when another formula finds the number.`, xp:18, coins:11
    },
    { id:'w14c3', title:`Both steps together`, kicker:'INDEX + MATCH', type:'formula',
      story:`Column A has names, column B what each person still has to pay.`,
      task:`In D1, find how much <b>Ravi</b> has to pay. Use INDEX and MATCH.`,
      grid:{ cols:6, rows:8, data:{A1:'Asha',B1:90,A2:'Imran',B2:240,A3:'Devi',B3:0,A4:'Ravi',B4:375,A5:'Sam',B5:60} },
      target:{ cell:'D1', value:375, mustUse:['INDEX','MATCH'] },
      hints:[`First the position: MATCH("Ravi",A1:A5,0).`,`Give this position to INDEX. The answer comes from B1:B5.`,`Try =INDEX(B1:B5,MATCH("Ravi",A1:A5,0)).`],
      explain:`MATCH says 4, and INDEX takes the fourth cell of B1:B5: 375. Insert a column between A and B, and the formula still works. A VLOOKUP with a fixed column number would not.`, xp:26, coins:16
    },
    { id:'w14c4', title:`Boss: look to the left`, kicker:'INDEX + MATCH beats VLOOKUP', type:'formula', boss:true,
      story:`The supplier's list has the price first and the item after it. VLOOKUP can't do this one.`,
      task:`In D1, find the price of <b>Glue</b>. The prices are in A1:A4, the items in B1:B4.`,
      grid:{ cols:6, rows:8, data:{A1:9,B1:'Pen',A2:580,B2:'Bag',A3:28,B3:'Glue',A4:12,B4:'Ruler'} },
      target:{ cell:'D1', value:28, mustUse:['INDEX','MATCH'] },
      hints:[`Search in the column with the items, B1:B4.`,`Fetch from the column with the prices, A1:A4.`,`Try =INDEX(A1:A4,MATCH("Glue",B1:B4,0)).`],
      explain:`Glue is third in B, and the third price in A is 28. "When would you use INDEX and MATCH instead of VLOOKUP?" is a classic interview question. Now you have the answer and an example.`, xp:32, coins:20
    },
    { id:'w14c5', title:`A ranking that updates itself`, kicker:'SORT', type:'formula',
      story:`The list must stay in the order of the shelves. For the notice board Kavi wants a ranking next to it.`,
      task:`In D1, show A1:B4 ordered by the second column, <b>largest first</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'Pen',B1:52,A2:'Bag',B2:87,A3:'Glue',B3:19,A4:'Ruler',B4:41} },
      target:{ cell:'D1', spillRows:[['Bag',87],['Pen',52],['Ruler',41],['Glue',19]], mustUse:['SORT'] },
      hints:[`Three parts: the table, the number of the column, the direction.`,`FALSE means not ascending, so the largest comes first.`,`Try =SORT(A1:B4,2,FALSE).`],
      explain:`The new table starts with Bag 87. Change a number on the left, and the ranking orders itself again. The sort button in the toolbar can't do that.`, xp:26, coins:16
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w15', icon:'🎲', name:'Beyond the Grid', tagline:'Charts, names and automation',
  lesson:{
    title:`Let the sheet work alone`,
    prof:`Every Monday Kavi copies the sales of the week, colours the heading and makes the same chart. That is twenty minutes, 52 times a year. A sheet can do much of this without anyone. This world shows what is possible, so that you know <b>which tool to look for</b> when a task comes back again and again.`,
    words:[
      [`Named range`, `A name for a block of cells, such as Sales for B2:B90.`],
      [`Macro`, `A recording of your clicks that can be played again.`],
      [`Script`, `A small program. In Google Sheets it is written in Apps Script, which is JavaScript.`],
      [`Trigger`, `Something that starts a script by itself, for example every Monday at 8.`]
    ],
    points:[
      `<b>Data → Named ranges</b> gives cells a name. <code>=SUM(Sales)</code> can be read aloud, <code>=SUM(B2:B90)</code> can't.`,
      `<code>=ARRAYFORMULA(A2:A*B2:B)</code> fills a whole column from one cell, also for rows that come later.`,
      `<b>Insert → Checkbox</b> puts TRUE or FALSE into a cell. <code>=COUNTIF(C2:C50,TRUE)</code> counts what is finished.`,
      `<code>=IMPORTHTML(link,"table",1)</code> reads the first table of a web page. It fails when the page changes or forbids it. This page here can't open other websites.`,
      `<b>Google Forms</b> writes each answer as a new row into a sheet. Formulas and charts on it update by themselves.`,
      `<b>Extensions → Macros</b> records clicks. <b>Extensions → Apps Script</b> is for everything that a recording can't do, such as sending a mail.`,
      `<b>Choosing a chart:</b> time needs a line, comparing needs bars, two numbers per point need a scatter chart. A pie works only for 2 or 3 parts of one whole.`
    ],
    sheet:{ rows:[['Task','Done?','Minutes'],['Count cash',true,10],['Order pens',false,15],['Clean shelf',true,20],['Finished','=COUNTIF(B2:B4,TRUE)',''],['Minutes left','=SUMIFS(C2:C4,B2:B4,FALSE)','']],
      notes:[`Two checkboxes are ticked. A ticked box is TRUE.`, `Only "Order pens" is open: 15 minutes.`] },
    example:`A dance school puts a QR code on the door. Parents fill in a form, each answer becomes a row, and a chart on the office screen shows how many children will come on Saturday. Nobody types anything twice.`,
    mistakes:[
      [`Automating something that you have done only once.`, `Do it by hand three times first. Then you know the steps and the special cases.`],
      [`Allowing a script from somebody you don't know.`, `A script can read and change your files. Read what it asks for before you press Allow.`]
    ],
    recap:`Names make formulas readable, forms collect, macros repeat clicks, scripts do the rest. First understand the task, then automate it.`
  },
  challenges:[
    { id:'w15c1', title:`Twelve months in one picture`, kicker:'Insert > Chart', type:'mcq',
      story:`Kavi wants to see whether the shop grows. There is one number for each month of the year.`,
      task:`Which chart fits?`,
      options:['A line chart','A pie chart with 12 pieces','A scatter chart of price and quantity','A table with bold numbers'], answer:0,
      why:[``, `Months are not parts of one cake, and nobody can compare 12 thin pieces.`, `That answers another question: do cheaper things sell more?`, `A table is exact, but the eye doesn't see the direction.`],
      hints:[`The months follow each other.`,`You want to see up and down.`,`One line through the twelve points shows the direction.`],
      explain:`Time goes from left to right, and the line shows growth, holidays and bad months at one glance.`, xp:12, coins:6
    },
    { id:'w15c2', title:`Rows that don't exist yet`, kicker:'ARRAYFORMULA', type:'mcq',
      story:`New sales are added every day. Column C should always be A times B, without copying the formula down each evening.`,
      task:`What do you do in Google Sheets?`,
      options:['Write one ARRAYFORMULA at the top of column C','Copy the formula 5000 rows down to be safe','Type the results','Hide column C'], answer:0,
      why:[``, `It works for a while, but it makes the file slow and fills it with zeros.`, `Then the numbers don't change with the data.`, `Hiding a column calculates nothing.`],
      hints:[`One formula should be responsible for the whole column.`,`Array means: many values at once.`,`The formula stands only in the first cell of the column.`],
      explain:`<code>=ARRAYFORMULA(IF(A2:A="","",A2:A*B2:B))</code> also leaves empty rows empty. Excel tables copy the formula into new rows by themselves.`, xp:16, coins:9
    },
    { id:'w15c3', title:`A formula that you can read`, kicker:'Named ranges', type:'mcq',
      story:`In a colleague's file you find =SUM(Rent). There is no cell with that address.`,
      task:`What is Rent?`,
      options:['A name for a range, made under Data → Named ranges','A spelling mistake','The name of a new function','A hidden comment'], answer:0,
      why:[``, `Then the cell would show #NAME?, not a result.`, `Functions have brackets behind their name.`, `Comments can't be used in formulas.`],
      hints:[`The formula works, so the sheet knows the word.`,`Somebody gave a name to a block of cells.`,`The Data menu has a list of all names.`],
      explain:`Open Data → Named ranges to see which cells belong to Rent. The name also moves along when rows are inserted.`, xp:14, coins:8
    },
    { id:'w15c4', title:`Six clicks every Monday`, kicker:'Macros', type:'mcq',
      story:`Kavi formats the weekly report in the same six steps every time and has never written a program.`,
      task:`What is the easiest help?`,
      options:['Record a macro','Learn Apps Script first','Use SUMIFS','Protect the sheet'], answer:0,
      why:[``, `It can do more, but for six fixed clicks a recording is enough.`, `SUMIFS adds numbers. It can't click for you.`, `Protection stops changes. Kavi wants to make them.`],
      hints:[`The steps are always the same.`,`Something could watch and repeat them.`,`Extensions → Macros → Record macro.`],
      explain:`Record once, give it a name and a key, and play it every Monday. Behind the recording is Apps Script. Opening it is a nice way to see your first script.`, xp:14, coins:8
    },
    { id:'w15c5', title:`The table on a web page`, kicker:'IMPORTHTML', type:'mcq',
      story:`A public web page shows today's vegetable prices in a table. Kavi's aunt wants them in her sheet.`,
      task:`Which formula reads the table?`,
      options:['=IMPORTHTML(link,"table",1)','=IMPORTRANGE(link,"A1:C9")','=VLOOKUP(link,A:C,3,FALSE)','=TEXTJOIN(link)'], answer:0,
      why:[``, `That one reads another Google Sheet, not a web page.`, `VLOOKUP searches in cells. It can't open a page.`, `TEXTJOIN only joins texts.`],
      hints:[`Web pages are written in HTML.`,`Import plus HTML.`,`The 1 stands for the first table on the page.`],
      explain:`The prices come in and are refreshed about once an hour. If the owner rebuilds the page, the formula may break, so don't build your accounts on it.`, xp:16, coins:9
    },
    { id:'w15c6', title:`Boss: nobody types twice`, kicker:'Google Forms + QUERY', type:'mcq', boss:true,
      story:`Customers should tell Kavi which books they want. On Friday Kavi needs one line per book with the number of wishes.`,
      task:`Which way needs no work after it is set up?`,
      options:['A form that writes into a sheet, and a pivot table or QUERY on that sheet','Photos of paper notes in a chat group','One shared sheet in which every customer may edit everything','A form, and every Friday somebody copies the answers into a new file'], answer:0,
      why:[``, `Somebody must read and type every photo.`, `Customers can delete or see the rows of others.`, `The copying is exactly the work that should disappear.`],
      hints:[`Collecting and counting should both happen by themselves.`,`Google Forms can fill a sheet, one row per answer.`,`On this sheet, a summary counts the rows per book.`],
      explain:`Form, sheet, summary: this chain is behind many small business tools. Everybody types once, and the count is always up to date.`, xp:24, coins:16
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w16', icon:'📗', name:'Excel Bridge', tagline:'From Google Sheets to Excel',
  lesson:{
    title:`Excel is a cousin, not a stranger`,
    prof:`Most job adverts say "Excel", not "Google Sheets". Don't worry: the grid, the addresses and almost all formulas of the last worlds are the same. It is like riding a friend's bike. The brakes feel different for a minute, but you already know how to ride. This world shows where things are and what Excel can do more.`,
    words:[
      [`Ribbon`, `The wide toolbar of Excel. Its tabs are Home, Insert, Formulas, Data, Review and View.`],
      [`Power Query`, `The part of Excel that loads files, cleans them and remembers every step.`],
      [`Excel table`, `A range with a name that grows by itself. You make it with Ctrl+T.`],
      [`Goal Seek`, `A tool that calculates backwards: you give the result, it finds the input.`]
    ],
    points:[
      `The <b>same</b> in both: SUM, IF, COUNTIFS, SUMIFS, VLOOKUP, INDEX, MATCH, dollar signs, error names.`,
      `<b>Ctrl+T</b> makes a table. Then you can write <code>=SUM(Sales[Amount])</code>, and new rows are included. In Google Sheets it is Format → Convert to table.`,
      `<b>Data → Get Data</b> opens Power Query. Clean a file once, and next month press only Refresh. For analysts this is the biggest gain of Excel, and Power BI has the same tool.`,
      `<b>Data → What-If Analysis → Goal Seek</b>: "Which price do I need for a profit of ₹10,000?"`,
      `Recorded macros in Excel are written in <b>VBA</b>, in Google Sheets in Apps Script (JavaScript).`,
      `Only in Google Sheets: QUERY, IMPORTRANGE, SPLIT, COUNTUNIQUE. Excel uses PivotTables, Power Query and TEXTSPLIT for these jobs.`,
      `Excel on a computer has files. Save with <b>Ctrl+S</b>, or switch on AutoSave when the file is in OneDrive.`
    ],
    sheet:{ rows:[['Price per bag','Cost per bag','Bags sold','Profit'],[650,480,40,'=(A2-B2)*C2'],[700,480,40,'=(A3-B3)*C3'],[730,480,40,'=(A4-B4)*C4']],
      notes:[`Kavi wants a profit of 10,000. ₹650 is not enough.`, `Better, but still below it.`, `Found by trying: ₹730. Goal Seek does this trying for you, in one step.`] },
    example:`An office gets twelve files a year from its branches, each with the same mess: empty rows, wrong headings, dates as text. In Power Query somebody cleans the first one. The other eleven need one click each.`,
    mistakes:[
      [`Sending a Google Sheet with QUERY as an Excel file.`, `Excel doesn't know QUERY. Build that summary as a PivotTable before you send it.`],
      [`Opening a CSV file with a double click in Excel, and losing the zeros of 00421.`, `Load it with Data → From Text/CSV and set the column to Text.`]
    ],
    recap:`Your formulas come with you. New are the places of the buttons, Ctrl+T, Power Query and Goal Seek.`
  },
  challenges:[
    { id:'w16c1', title:`From the result to the price`, kicker:'Goal Seek', type:'mcq',
      story:`The formula for the profit is ready. Kavi knows the profit that is needed and asks which price leads to it.`,
      task:`Which Excel tool finds the price?`,
      options:['Goal Seek','Conditional formatting','A PivotTable','Text to Columns'], answer:0,
      why:[``, `It colours cells, it doesn't change a price.`, `It summarises rows that are already there.`, `It cuts texts apart.`],
      hints:[`Normally you give the inputs and get the result. Here it is the other way round.`,`The tool looks for a goal.`,`Data → What-If Analysis → Goal Seek.`],
      explain:`You name three things: the cell with the profit, the value it should have, and the cell that may change. Excel tries until it fits. In Google Sheets there is an add-on for it.`, xp:14, coins:8
    },
    { id:'w16c2', title:`What did the recorder write?`, kicker:'VBA vs Apps Script', type:'mcq',
      story:`You recorded a macro in the Excel program on your computer and open it to change one line.`,
      task:`Which language do you see?`,
      options:['VBA','JavaScript','Python','SQL'], answer:0,
      why:[``, `This is what Google Sheets writes.`, `Python in Excel exists, but the recorder doesn't write it.`, `SQL asks databases. It can't click buttons.`],
      hints:[`It is Microsoft's own language for Office.`,`The first two letters stand for Visual Basic.`,`Visual Basic for Applications.`],
      explain:`VBA. You don't need it as a beginner. But when a job advert says "macros", this is what is meant. Files with macros end in .xlsm.`, xp:12, coins:7
    },
    { id:'w16c3', title:`A range that grows`, kicker:'Excel Tables', type:'mcq',
      story:`Every day new sales are typed under the old ones. The total at the top always forgets the new rows.`,
      task:`What solves this in Excel for good?`,
      options:['Turn the range into a table with Ctrl+T','Change the formula every evening','Freeze the top row','Merge the empty cells below'], answer:0,
      why:[``, `One evening somebody forgets it.`, `Then the heading stays in view, but the total is still wrong.`, `Merged cells make trouble for sorting, and don't add anything.`],
      hints:[`Excel should know that the new row belongs to the old ones.`,`There is an object that has a name and grows.`,`Insert → Table, or Ctrl+T.`],
      explain:`Now =SUM(Sales[Amount]) always takes the whole column. PivotTables and charts that are built on the table grow too.`, xp:16, coins:9
    },
    { id:'w16c4', title:`Boss: will it work over there?`, kicker:'Cross-platform formulas', type:'mcq', boss:true,
      story:`Your report in Google Sheets uses SUMIFS, INDEX, MATCH and one QUERY. The boss opens it in Excel.`,
      task:`What do you change before you send it?`,
      options:['Only the QUERY: build this summary as a PivotTable','Nothing, all of it works in Excel','Everything, because formulas can\'t be moved','SUMIFS, because Excel has only SUMIF'], answer:0,
      why:[``, `Excel doesn't know QUERY and can only keep its last values.`, `Most functions have the same name and the same parts.`, `SUMIFS has been in Excel since 2007.`],
      hints:[`Three of the four functions exist in both programs.`,`One of them belongs only to Google.`,`It is the one with SELECT in it.`],
      explain:`SUMIFS, INDEX and MATCH move without a change. Before you send a file to somebody with another program, open it there once yourself. Excel for the web is free.`, xp:26, coins:18
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w17', icon:'📊', name:'Dashboard Architect', tagline:'One page, one decision',
  lesson:{
    title:`One page that answers the question`,
    prof:`On Monday morning Kavi has three minutes. "Are we doing well? Where do I have to look?" A dashboard answers this on <b>one page</b>, without scrolling and without explaining. The hard part is not the colours. It is choosing the few numbers that lead to a decision, and leaving out all the others.`,
    words:[
      [`Dashboard`, `One page that shows the state of things. In a car, it is speed and fuel, not the whole engine.`],
      [`KPI`, `Key performance indicator: a number that tells whether a goal is reached, such as sales per week.`],
      [`Scorecard`, `One KPI, shown large, best with its goal or last week's number next to it.`],
      [`Source data`, `The sheet with the raw rows. The dashboard only reads it.`]
    ],
    points:[
      `<b>1. Question.</b> Write down who reads it and what they decide with it. For Kavi: do I order more, and what?`,
      `<b>2. Data.</b> Keep the raw rows in their own tab. Nobody types on the dashboard.`,
      `<b>3. Top row.</b> Two to four scorecards: <code>=SUM(…)</code> for the total, <code>=AVERAGE(…)</code> for a typical bill.`,
      `<b>4. Middle.</b> One chart that shows the direction, most often a line over time.`,
      `<b>5. Below.</b> One small table for the details, from QUERY or a pivot table.`,
      `<b>6. Signals.</b> Colour only what needs attention. If everything is coloured, nothing stands out.`,
      `A number alone says little. "₹5,750" becomes useful as "₹5,750, goal ₹5,000".`
    ],
    sheet:{ rows:[['Week','Sales','','Card','Value'],['W1',1200,'','Sales','=SUM(B2:B5)'],['W2',900,'','Goal',5000],['W3',1500,'','Goal reached','=E2/E3'],['W4',1100,'','Status','=IF(E2>=E3,"On track","Below goal")']],
      notes:[`The four weeks together: 4700.`, `The goal is typed in one cell. It is an input.`, `0.94 means 94%. Give the cell the % format.`, `The last card says it in words. A busy reader needs only this one.`] },
    example:`A clinic shows three cards on its screen: patients today, average waiting time, free beds. When the waiting time is over 30 minutes the card turns red, and somebody opens a second desk. The number leads to an action. That is a good KPI.`,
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
    <div class="ld-caption">The rows on the left are the only place where somebody types. Cards, chart and table read them.</div>`,
    mistakes:[
      [`Fifteen charts on one page, because the data was there.`, `Ask for each one: what would I do differently after seeing it? If the answer is "nothing", remove it.`],
      [`A bar chart that doesn't start at zero.`, `Then 105 looks twice as big as 100. Bars always start at zero.`]
    ],
    recap:`Question first, raw data in its own tab, few cards, one chart, one table, and colour only as a signal.`
  },
  challenges:[
    { id:'w17c1', title:`Card one: the total`, kicker:'KPI scorecard: SUM', type:'formula',
      story:`The first card shows what the shop sold in five weeks. The weekly numbers are in column C.`,
      task:`In B1, add up C2:C6.`,
      grid:{ cols:6, rows:8, data:{A1:'Sales',C1:'Per week',C2:1150,C3:980,C4:1420,C5:760,C6:1340} },
      target:{ cell:'B1', value:5650, mustUse:['SUM'] },
      hints:[`A card is a normal formula in a big font.`,`The range starts below the heading, in C2.`,`Try =SUM(C2:C6).`],
      explain:`5650. The card reads the data, so nobody has to type it. For new weeks, use a longer range or a table.`, xp:18, coins:10
    },
    { id:'w17c2', title:`Card two: a typical bill`, kicker:'KPI scorecard: AVERAGE', type:'formula',
      story:`More sales can mean more customers or bigger bills. The second card shows which one it is.`,
      task:`In B1, work out the average bill from B2:B6.`,
      grid:{ cols:6, rows:8, data:{A1:'Average bill',B2:240,B3:310,B4:180,B5:420,B6:350} },
      target:{ cell:'B1', value:300, mustUse:['AVERAGE'] },
      hints:[`Total divided by the number of bills.`,`One function does both.`,`Try =AVERAGE(B2:B6).`],
      explain:`₹300 per bill. In reports this is called average order value. If sales go up and this number stays, more people came to the shop.`, xp:18, coins:10
    },
    { id:'w17c3', title:`The picture in the middle`, kicker:'Choosing the right chart', type:'mcq',
      story:`The question for the middle of the page is: "Are the weekly sales going up or down?"`,
      task:`Which chart do you put there?`,
      options:['A line chart of sales per week','A pie chart of sales per week','A bar chart of sales per item','A big logo of the shop'], answer:0,
      why:[``, `A pie shows shares of a whole. It can't show a direction.`, `This is a good chart for another question: what sells best?`, `It takes the best place on the page and says nothing.`],
      hints:[`The words "going up or down" are about time.`,`The weeks must stand in their order, from left to right.`,`A line leads the eye from one week to the next.`],
      explain:`Start with the question, then the chart almost chooses itself. Give the chart a title that says the answer, such as "Sales grow since May".`, xp:12, coins:6
    },
    { id:'w17c4', title:`The table below`, kicker:'QUERY for the dashboard', type:'formula',
      story:`If the total is low, Kavi asks "where?". A small table with one line per kind of product gives the answer.`,
      task:`In F1, query A1:B6: take <b>A</b> and the <b>sum of B</b>, grouped by <b>A</b>. There is one heading row.`,
      grid:{ cols:7, rows:8, data:{A1:'Kind',B1:'Sales',A2:'Paper',B2:300,A3:'Pens',B3:120,A4:'Paper',B4:450,A5:'Pens',B5:80,A6:'Bags',B6:600} },
      target:{ cell:'F1', spillRows:[['Kind','sum Sales'],['Bags',600],['Paper',750],['Pens',200]], mustUse:['QUERY','GROUP BY'] },
      hints:[`One line per kind means GROUP BY A.`,`SELECT needs the kind and the sum: A, SUM(B).`,`Try =QUERY(A1:B6,"SELECT A, SUM(B) GROUP BY A",1).`],
      explain:`Bags 600, Paper 750, Pens 200. Add ORDER BY SUM(B) DESC, and the strongest kind is always on top.`, xp:26, coins:16
    },
    { id:'w17c5', title:`A signal, not a rainbow`, kicker:'Conditional formatting', type:'action',
      story:`The page shows five days. Weak days, below ₹800, should catch the eye. All others stay plain.`,
      task:`Give A1:A5 a rule: less than <b>800</b>, red.`,
      grid:{ cols:6, rows:8, data:{A1:1150,A2:760,A3:980,A4:640,A5:1340} },
      target:{ action:'condformat', range:'A1:A5', op:'<', value:800, color:'red' },
      hints:[`Select A1:A5 and open Conditional formatting.`,`This time the sign is <, and the colour is red.`,`Type 800 and press Apply. A2 and A4 turn red.`],
      explain:`Two days out of five need a question: what happened there? Some people can't tell red from green, so on a real dashboard add a word or a sign too.`, xp:22, coins:14
    },
    { id:'w17c6', title:`Boss: draw the comparison`, kicker:'Insert > Chart', type:'action', boss:true,
      story:`For the meeting with the family Kavi wants to compare the four kinds of products in one picture.`,
      task:`Select A1:B5 and insert a <b>Bar</b> chart.`,
      grid:{ cols:6, rows:8, data:{A1:'Kind',B1:'Sales',A2:'Paper',B2:750,A3:'Pens',B3:200,A4:'Bags',B4:600,A5:'Books',B5:410} },
      target:{ action:'chart', type:'bar' },
      hints:[`Select names and numbers together, with the headings.`,`Open Insert → Chart, or the chart button.`,`Choose Bar chart and press Apply.`],
      explain:`Four bars, and Paper is the longest. Sort the table before you draw: bars from large to small are read twice as easily. Cards, table, signal and chart: you have built all parts of a dashboard.`, xp:26, coins:16
    }
  ]
},

// ---------------------------------------------------------
{
  id:'w18', icon:'🔁', name:'Pivot Mastery', tagline:'Thousands of rows, one small table',
  lesson:{
    title:`Four boxes, any summary`,
    prof:`A pivot table is the tool analysts open first. It needs no formula. You only put headings into four boxes: what goes <b>down</b>, what goes <b>across</b>, what is <b>calculated</b>, and which rows <b>count at all</b>. The trick is to translate the question. "Sales <u>per city</u>" becomes city in Rows, sales in Values.`,
    words:[
      [`Field`, `One column of the source data, known by its heading.`],
      [`Aggregation`, `How many values become one: SUM, COUNT, AVERAGE, MIN or MAX.`],
      [`Cross-tab`, `A summary with groups down the side and across the top, like a timetable.`],
      [`Grand total`, `The result over all rows that are left after the filter.`]
    ],
    points:[
      `<b>Rows</b>: the word after "per" in the question. One line for each value.`,
      `<b>Columns</b>: a second "per", spread to the right. Use it for something with few values, such as cash or card.`,
      `<b>Values</b>: the number and the way to calculate it. "How much" is SUM, "how many" is COUNT, "typical" is AVERAGE, "largest" is MAX.`,
      `<b>Filters</b>: which rows take part. The word after "only" in the question.`,
      `Two fields in Rows give two levels: city, and inside it the product.`,
      `The grand total of an average is the average of <b>all rows</b>, not the average of the averages.`,
      `Here and in Google Sheets the pivot follows the data. <b>In Excel you must press Refresh</b> (Data → Refresh All), or you show old numbers.`
    ],
    sheet:{ rows:[['City','Item','Sales','Per city',''],['Madurai','Pen',300,'Madurai','=SUMIF(A2:A6,D2,C2:C6)'],['Theni','Pen',200,'Theni','=SUMIF(A2:A6,D3,C2:C6)'],['Madurai','Bag',700,'Karur','=SUMIF(A2:A6,D4,C2:C6)'],['Karur','Pen',500,'All','=SUM(E2:E4)'],['Theni','Bag',350,'','']],
      notes:[`This is what a pivot does, written by hand: one line for each city, with its sum.`, `By hand you must know the cities before. A pivot finds them alone, and with two taps it shows items instead of cities.`] },
    example:`"What is the average bill per city, only for card payments?" Rows: City. Values: Bill with AVERAGE. Filter: Payment = Card. Read the question like this in an interview, aloud, before you touch the mouse.`,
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
    <div class="ld-caption">Left the raw rows, in the middle the four boxes, right the result: one line per region and a grand total.</div>`,
    mistakes:[
      [`The pivot counts instead of adding.`, `One cell in the column has text or is empty, and Excel then chooses COUNT. Clean the column, then set SUM.`],
      [`Two lines for the same city.`, `"Theni" and "Theni " are two texts. Clean with TRIM first.`],
      [`Data without headings, or with empty rows.`, `The boxes need one heading per column. Fill row 1 and remove empty rows.`]
    ],
    recap:`"Per" goes into Rows or Columns, the number into Values, "only" into Filters. In Excel, refresh.`
  },
  challenges:[
    { id:'w18c1', title:`Sales per city`, kicker:'Pivot: SUM', type:'action',
      story:`Five sales from three cities. The family asks: how much did we sell per city?`,
      task:`Make a pivot table. Rows: <b>City</b> (A). Values: <b>Sales</b> (B) with <b>SUM</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'City',B1:'Sales',A2:'Madurai',B2:420,A3:'Theni',B3:260,A4:'Madurai',B4:580,A5:'Theni',B5:310,A6:'Karur',B6:500} },
      target:{ action:'pivot', groupCol:'A', valueCol:'B', agg:'sum' },
      hints:[`"Per city" tells you what goes into Rows.`,`"How much" means SUM.`,`Rows: City. Values: Sales, SUM.`],
      explain:`Madurai 1000, Theni 570, Karur 500, together 2070. Always compare the grand total with a simple SUM of the column. If they differ, rows are missing.`, xp:24, coins:14
    },
    { id:'w18c2', title:`How many bills?`, kicker:'Pivot: COUNT', type:'action',
      story:`The same cities, another question: how many <b>bills</b> did each one write?`,
      task:`Make a pivot table. Rows: <b>City</b> (A). Values: <b>Bill</b> (B) with <b>COUNT</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'City',B1:'Bill',A2:'Madurai',B2:1041,A3:'Theni',B3:1042,A4:'Madurai',B4:1043,A5:'Theni',B5:1044,A6:'Karur',B6:1045} },
      target:{ action:'pivot', groupCol:'A', valueCol:'B', agg:'count' },
      hints:[`Adding bill numbers makes no sense.`,`"How many" means COUNT.`,`Rows: City. Values: Bill, and change SUM to COUNT.`],
      explain:`Madurai 2, Theni 2, Karur 1. With SUM you would get 2084 for Madurai: a number that looks real and means nothing. The sheet doesn't warn you. Only you know what a column means.`, xp:24, coins:14
    },
    { id:'w18c3', title:`Who has the bigger bills?`, kicker:'Pivot: AVERAGE', type:'action',
      story:`Do people spend more with a card than with cash?`,
      task:`Make a pivot table. Rows: <b>Payment</b> (A). Values: <b>Bill</b> (B) with <b>AVERAGE</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'Payment',B1:'Bill',A2:'Card',B2:520,A3:'Cash',B3:110,A4:'Card',B4:680,A5:'Cash',B5:90,A6:'Cash',B6:160} },
      target:{ action:'pivot', groupCol:'A', valueCol:'B', agg:'avg' },
      hints:[`Compare typical bills, not totals.`,`There are more cash bills than card bills, so a sum would not be fair.`,`Rows: Payment. Values: Bill, AVERAGE.`],
      explain:`Card 600, Cash 120. The grand total says 312, the average of all five bills, not 360, the middle of 600 and 120. With only five bills this is a hint, not a proof.`, xp:26, coins:16
    },
    { id:'w18c4', title:`The largest order`, kicker:'Pivot: MAX', type:'action',
      story:`For the delivery van Kavi has to know the biggest order of each customer.`,
      task:`Make a pivot table. Rows: <b>Customer</b> (A). Values: <b>Boxes</b> (B) with <b>MAX</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'Customer',B1:'Boxes',A2:'School',B2:14,A3:'Office',B3:6,A4:'School',B4:32,A5:'Office',B5:9,A6:'Office',B6:3} },
      target:{ action:'pivot', groupCol:'A', valueCol:'B', agg:'max' },
      hints:[`One single order must fit into the van, not all of them together.`,`The largest value is MAX.`,`Rows: Customer. Values: Boxes, MAX.`],
      explain:`School 32, Office 9. The van needs room for 32 boxes. The average would have said 23, and nine boxes would stay on the street.`, xp:26, coins:16
    },
    { id:'w18c5', title:`City, then item`, kicker:'Pivot: two levels', type:'action',
      story:`Madurai sells well. But with what? The family wants every city, and inside it every item.`,
      task:`Make a pivot table. Rows: <b>City</b> (A) and then <b>Item</b> (B). Values: <b>Sales</b> (C) with <b>SUM</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'City',B1:'Item',C1:'Sales',A2:'Madurai',B2:'Pen',C2:320,A3:'Madurai',B3:'Bag',C3:450,A4:'Theni',B4:'Pen',C4:180,A5:'Theni',B5:'Bag',C5:540,A6:'Madurai',B6:'Bag',C6:200} },
      target:{ action:'pivot', groupCols:['A','B'], valueCol:'C', agg:'sum' },
      hints:[`"Every city, and inside it every item" is two groups.`,`Add a second field under Rows.`,`Rows: City, then Item. Values: Sales, SUM.`],
      explain:`Madurai: Bag 650, Pen 320. Theni: Bag 540, Pen 180. The order of the two fields is the order of your thoughts: first the city, then what it sells.`, xp:30, coins:18
    },
    { id:'w18c6', title:`Only what was paid`, kicker:'Pivot: filter', type:'action',
      story:`Some orders were cancelled. They must not be in the sales.`,
      task:`Make a pivot table. Rows: <b>City</b> (A). Values: <b>Sales</b> (C) with <b>SUM</b>. Filter: <b>Status</b> (B) is <b>Paid</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'City',B1:'Status',C1:'Sales',A2:'Madurai',B2:'Paid',C2:400,A3:'Madurai',B3:'Cancelled',C3:900,A4:'Theni',B4:'Paid',C4:350,A5:'Theni',B5:'Paid',C5:150} },
      target:{ action:'pivot', groupCol:'A', valueCol:'C', agg:'sum', filter:{col:'B', op:'=', val:'Paid'} },
      hints:[`The word "only" belongs into Filters.`,`Filter the field Status and keep just one value.`,`Rows: City. Values: Sales, SUM. Filter: Status, only Paid.`],
      explain:`Madurai 400, Theni 500. Without the filter Madurai would win with 1300, and the family would praise the wrong shop. Write the filter next to every report: "paid orders only".`, xp:32, coins:20
    },
    { id:'w18c7', title:`Boss: the whole question`, kicker:'Pivot: all together', type:'action', boss:true,
      story:`"Show me the sales per city and item, but only the ones that were ordered by phone."`,
      task:`Make a pivot table. Rows: <b>City</b> (A), then <b>Item</b> (B). Values: <b>Sales</b> (D) with <b>SUM</b>. Filter: <b>Order</b> (C) is <b>Phone</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'City',B1:'Item',C1:'Order',D1:'Sales',A2:'Madurai',B2:'Pen',C2:'Phone',D2:240,A3:'Madurai',B3:'Pen',C3:'Shop',D3:800,A4:'Theni',B4:'Bag',C4:'Phone',D4:450,A5:'Theni',B5:'Pen',C5:'Phone',D5:120,A6:'Madurai',B6:'Bag',C6:'Phone',D6:650} },
      target:{ action:'pivot', groupCols:['A','B'], valueCol:'D', agg:'sum', filter:{col:'C', op:'=', val:'Phone'} },
      hints:[`Take the sentence apart: "per … and …", "sales", "only".`,`Two fields in Rows, one in Values, one in Filters.`,`Rows: City, Item. Values: Sales, SUM. Filter: Order, only Phone.`],
      explain:`Madurai Bag 650, Madurai Pen 240, Theni Bag 450, Theni Pen 120. The sale of 800 in the shop is not in it. You translated a spoken question into a report, and that is the daily work of an analyst.`, xp:40, coins:26
    },
    { id:'w18c8', title:`Final boss: down and across`, kicker:'Pivot: rows and columns', type:'action', boss:true,
      story:`On one small page the family wants to compare phone and shop for every city, side by side.`,
      task:`Make a pivot table. Rows: <b>City</b> (A). Columns: <b>Order</b> (C). Values: <b>Sales</b> (D) with <b>SUM</b>.`,
      grid:{ cols:6, rows:8, data:{A1:'City',B1:'Item',C1:'Order',D1:'Sales',A2:'Madurai',B2:'Pen',C2:'Phone',D2:240,A3:'Madurai',B3:'Pen',C3:'Shop',D3:800,A4:'Theni',B4:'Bag',C4:'Phone',D4:450,A5:'Theni',B5:'Pen',C5:'Shop',D5:120,A6:'Madurai',B6:'Bag',C6:'Phone',D6:650} },
      target:{ action:'pivot', groupCol:'A', colCols:['C'], valueCol:'D', agg:'sum' },
      hints:[`"Side by side" is a sign for the box Columns.`,`The cities go down, phone and shop go across.`,`Rows: City. Columns: Order. Values: Sales, SUM.`],
      explain:`Madurai has 890 by phone and 800 in the shop, Theni 450 and 120. Rows, Columns, Values and Filters: you have used all four boxes. The same boxes wait for you in Excel, Power BI and most other tools.`, xp:45, coins:30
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
   the rest are generated, one for each world and each challenge.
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
  w11c4: 'Excel takes one condition, so multiply them: <code>=FILTER(A1:C5,(B1:B5="Madurai")*(C1:C5&gt;500))</code>. That is also accepted here.',
  w11c5: 'QUERY is only in Google Sheets. In Excel, FILTER gives the same rows.',
  w11c6: 'QUERY is only in Google Sheets. In Excel, use a PivotTable or <code>=SUMIFS(C2:C4,B2:B4,"Madurai")</code> for each city.',
  w11c6i: 'IMPORTRANGE is only in Google Sheets. In Excel: <b>Data → Get Data → From File</b>.',
  w12c1: 'Excel (Microsoft 365) writes <code>REGEXTEST</code> instead of REGEXMATCH. That is also accepted here.',
  w12c3: 'Excel (Microsoft 365) writes <code>REGEXTEST</code> instead of REGEXMATCH. That is also accepted here.',
  w12c5: 'Excel (Microsoft 365) writes <code>REGEXTEST</code> instead of REGEXMATCH. That is also accepted here.',
  w14c5: 'Excel uses -1 for descending: <code>=SORT(A1:B4,2,-1)</code>. That is also accepted here.',
  w17c4: 'QUERY is only in Google Sheets. In Excel this table is a PivotTable, or <code>=SUMIFS(B2:B6,A2:A6,"Paper")</code> for each kind.'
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
