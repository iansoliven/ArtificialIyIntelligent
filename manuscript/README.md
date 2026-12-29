# What the Matchbox Remembers

*A first encounter with machine learning*

I have taken one red bead out of a matchbox. I haven’t touched the blue ones. How have I made it more likely that the next bead out will be blue?

![An open matchbox with three red, four blue and four gold beads. A fourth red bead lies on the table.](figures/matchbox.png)

A moment ago the box held four beads of each color. Shake it well and draw without looking. Blue had four chances in twelve. Now it has four in eleven. Imagine holding a raffle ticket and watching the organizer tear up somebody else’s. Your ticket has improved.

Give the colors a job. Red says to open a game of tic-tac-toe in a corner, blue to play at the middle of an edge, gold to take the center. The bead on the table came out because the machine opened in a corner and lost.

Here is a much more troublesome question. Was there anything wrong with playing in a corner?

In a few pages you will have seen the game that cost the machine that bead. You will be able to put your finger on the square where the trouble arose. The machine has a rather different view of the matter.

You can follow the story with a pencil. To play along, download [the Learning Machines lab](../output/Learning-Machines.html) and open the HTML file in a browser. The [paper kit](../output/pdf/Hexapawn-Tabletop-Kit.pdf) will let you build the second player at a kitchen table. Save the pencil. Later on, someone will find a remarkable use for its lead.

## The player in the drawer

Suppose you are in charge of the machinery. Two players take turns marking empty squares, one with X and one with O. Three in a line, including a diagonal, wins. A full board without a winner is a draw. You play O. The matchboxes play X. They have struck a good bargain. They get to go first, and you do all the work.

In the early 1960s the British computer scientist Donald Michie called his player [MENACE](https://gwern.net/doc/reinforcement-learning/model-free/1963-michie.pdf#page=2), short for Matchbox Educable Noughts and Crosses Engine. Each box bore a picture of a different position. You found the picture that matched the board, shook the box and tipped it. A little V inside caught a bead. Your other duty was to carry out its instructions.

![The three possible kinds of opening. Four individual corners share one chance in three. Four individual edges share another. The center has the last third to itself.](figures/openings.png)

The little boards show what the colors mean in the opening box. Other boxes have their own keys. Would you bet on the center square or the upper left square? In our lab a fresh box gives each *kind* of move an equal chance. If red comes up, a second lottery picks one of the four corners equally. The upper left square gets a quarter of a third, or one chance in twelve. The center gets a whole third. Before the machine has played a game, it already favors one square over another.

Now put an X in one corner and an O in the center. Turn the paper a quarter turn. Would your next move be any worse if you turned it along with the paper?

That simple test saves a good deal of cardboard. Our [304-box arrangement](https://chalkdustmagazine.com/features/menace-machine-educable-noughts-crosses-engine/) uses the same box for positions that match after a turn or a reflection. With just one square left, the player needs no advice at all. We have supplied a powerful piece of knowledge about the world. Every time a corner earns a reward in the opening box, all four corners benefit.

## The trial of the red bead

Here is the entire case against red. Columns run from A to C. Row 1 is at the top. Try playing both sides on paper. Whenever X moves, put a finger on the square you would have chosen.

Use fresh boxes throughout this game. The first bead sends X to A1. You take the center, B2. The machine consults a new box and puts X in the opposite corner, C3. You play O at B1. Stop here. Which square must X take to keep you from winning on your next turn?

![After four moves O threatens B3. X instead takes A3. O plays B3 and completes the middle column.](figures/trial.png)

The third box sends X to A3. You put O at B3 and win straight down the middle. A single glance at the left board would have told a human player to occupy B3. The matchbox has no way to glance.

In our version of [Michie’s scoring rule](https://gwern.net/doc/reinforcement-learning/model-free/1963-michie.pdf#page=2), keep track of every bead X used. Return each to its own box. For a win, add three more of the selected color to each of those boxes. For a draw, add one. For a loss, remove one.

As the game goes on, the boxes get more lightly stocked. On its first four turns X starts with four, three, two and one bead per choice, respectively. Now we can do the accounts.

The corner color in box **#001** falls from four beads out of twelve to three out of eleven. The C3 choice in **#004** falls from three out of twelve to two out of eleven. The A3 choice in **#048** falls from two out of ten to one out of nine. The other 301 boxes have unimpeachable alibis.

We can acquit the opening of at least one charge. It didn’t force X to leave B3 open. Yet the opening pays the same fine as the move that did. Working out how much of a result belongs to each earlier decision is called **credit assignment**. Losing a game is a very economical way of receiving bad news. Six moves, one verdict.

## What a lucky win can buy

Let us give red a separate trial. Start with a fresh box. This time X opens in a corner and wins. We put three extra red beads in the drawer. Seven of its fifteen beads now say “corner.” The chance of opening in a corner has risen from a third to nearly a half.

![The opening box begins with four red beads among twelve. After one corner win there are seven red beads among fifteen.](figures/odds.png)

What is the chance of *winning* if X opens in a corner?

We haven’t the faintest idea from those counts alone. Seven out of fifteen tells us what the machine is inclined to do. It says nothing so precise about how good an idea that is. All seven red beads could be accounted for by the four we put there at the beginning and one stroke of luck.

The instructions for changing the contents of a drawer are a **learning algorithm**. They stay the same from game to game. The collection of boxes, with its shifting population of beads, is our **model**. You could copy the instructions in a minute. Copying an experienced player would keep you busy counting beads all afternoon.

This way of learning from the consequences of actions is called **reinforcement learning**. A reward makes the action more likely here. Having several colors still in the box gives a neglected move a chance to show what it can do. Trying alternatives is called **exploration**. Remove the last bead of a color and, so long as the box stays that way, the machine can never discover that the move might have worked.

### An experiment with ten beads

In MENACE, open **Box library**, choose **#001** and select **Experiment with a copy**. Give Corner one bead, Edge two and Center seven. On paper, use ten folded slips. Guess how many times the center will come up in a hundred draws. Choose **Draw 100 times** or draw by hand, replacing the slip each time.

Is your count exactly seventy? Try again. The odds stay put while the tally wanders. Now set Corner to zero. Which prediction can you make with complete confidence?

A corner cannot come up. Even a thousand draws from this copy teach it nothing. Each bead goes straight back. To watch learning, play an actual game and open **Review changes**. Turn on **Draw beads manually** and choose **Restart** to pause before the next opening. The board is beautifully clean. The drawer remembers.

## The examining room

Has MENACE got better? We ought to settle the meaning of “better” before we peek at the score. Let’s count the fraction of new games that X wins. Draws earn beads during practice, but a draw won’t count as a win on this examination.

One examiner plays O by choosing at random among legal squares. The other, called Tactical in the lab, takes a win whenever one is on offer. Otherwise it avoids handing X a win on the next turn if it can. It chooses at random among the remaining possibilities. Both examiners will sometimes do something foolish.

One class of machines plays 500 practice games apiece against Random. Another class gets the same amount of practice against Tactical. A third class comes straight out of the box. Now comes the important bit. We seal the supplies of spare beads. During the exam every bead goes back where it came from, even after a victory.

![Win rates for X. Untaught, 60.6% against Random and 9.7% against Tactical. After random practice, 75.3% and 14.3%. After tactical practice, 76.7% and 55.5%.](figures/exam.png)

*Each percentage is the fraction of games X won over 20 runs of 1,000 new games. The [experiment](../tools/test-opponents.cjs) uses the lab’s game rules. The app’s Auto-train keeps changing beads, so its running score answers a different question.*

Read down the left column. Both trained pupils beat Random about three games in four. Would you have guessed that these two, almost indistinguishable on this exam, would finish more than forty percentage points apart on the other?

In the game that cost red a bead, Random might well have wandered off instead of taking B3. Tactical would have taken it every time. The opponent helps decide which mistakes a pupil can afford to keep making.

**Training** lets experience change the machine. Using what it has learned to make a choice is often called **inference**. [Testing](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets) asks how well those choices work on fresh cases. A new game can revisit old positions. We have evidence about two particular opponents. The question of how X would fare against you is delightfully open.

## A machine you can cut out

Martin Gardner found a way to bring the cost of a matchbox education down to pocket money. His [Hexapawn](https://gwern.net/doc/reinforcement-learning/model-free/1991-gardner-ch8amatchboxgamelearningmachine.pdf#page=4) has six pawns, nine squares and, for our first lesson, precisely one envelope.

Set three coins heads up across the bottom row. These are yours, shown as rings below. Put three tails up across the top for the machine, shown as solid discs. You move first, toward row 1. The machine moves toward row 3. A pawn steps straight ahead one square into a vacancy. It can take an enemy pawn by stepping one square diagonally forward onto it. Reach the far row, capture the last enemy pawn or leave your opponent without a legal move and you win.

![Your hollow pawn moves from B3 to B2. A solid machine pawn moves from A1 to A2. Your B2 pawn captures the solid pawn on C1 to reach the far row.](figures/pawns.png)

Move your middle pawn up to B2. Find card **#002** in the [kit](../output/pdf/Hexapawn-Tabletop-Kit.pdf). If you have only an envelope, put four slips in it. Write a different reply on each, in this order.

| Slip 1 | Slip 2 | Slip 3 | Slip 4 |
| --- | --- | --- | --- |
| A1 to A2 | A1 takes B2 | C1 to C2 | C1 takes B2 |

For this demonstration, fish out slip 1 deliberately. Move the machine’s left pawn forward as instructed. Do you see a way to win in one move?

Take the pawn on C1 with your pawn on B2. You have reached the far side. Set slip 1 aside, outside the envelope. Shuffle the rest. Play the same opening again and let chance choose the reply this time. The machine’s chance of repeating that particular mistake has gone from one in four to zero. Each surviving reply now has one chance in three.

Slip 3 still lurks in the envelope. Imagine drawing it. You can win on A1. A mirror would have told us that. Somebody will have to tell the envelope.

## A lesson travels backward

Put all four slips back in #002. We are going to let the machine get away with exactly the same blunder. How long do you suppose the reprieve will last?

Once more you play B3 to B2. The machine plays A1 to A2. Instead of winning, advance your right pawn from C3 to C2. Find **#007**. The machine has exactly two moves. Make a second envelope for them.

![Card 007 offers two captures. If the machine takes C2 from B1, you win on C1. If it takes B2 from C1, you win on B1.](figures/fork.png)

Try the left branch first. The machine moves B1 to C2, taking your pawn. Your pawn on B2 takes C1 and wins. Under Gardner’s rule only the machine’s **last** slip pays for a loss. Discard the first slip from #007. Slip 1 goes safely home to #002.

Repeat the opening, including your act of mercy. This time the only slip in #007 sends C1 to B2. You take B1 from C2 and win again. Out goes the second slip. Again the first envelope escapes.

Play the sequence a third time. You open #007 and find nothing.

Here, an empty envelope is an instruction to resign. The machine loses its last slip actually played. Look where that slip came from. It was slip 1 from **#002**, the move we knew was bad two games ago.

There is something exquisite about a message carried by an absence. Nobody had to write “avoid this position” on the second envelope. Its emptiness passed the lesson along.

In ordinary play you draw blindly. If the machine wins, return the slips it drew in that game. Previously discarded slips stay out. You might wait a long while for these exact games to occur. We staged them to see how a verdict can travel through time, one lost game at a time.

## Would you buy the mouse?

Take a trained machine apart. Which part would you keep?

For a matchbox player, you would keep the drawers and a legible key to what the colors mean. The human operator can go home. Tomorrow somebody else can shake the boxes just as well. How much of the game belongs in the key is a wonderfully practical question.

Stuart C. Hight of Bell Laboratories built [NIMBLE](https://gwern.net/doc/reinforcement-learning/model-free/1991-gardner-ch8amatchboxgamelearningmachine.pdf#page=7), an eighteen-box player for a game of Nim starting with three heaps of three counters. A turn takes one or more counters from a single heap. Suppose the heaps now contain one, two and three counters. Exchange the smallest heap and the largest. What new move have you made possible?

![Three heaps containing one, two and three counters, then three, two and one. All legal choices survive the exchange.](figures/heaps.png)

None. A designer can treat the two arrangements as the same situation. This choice of how to describe what the machine sees is called a **representation**. In Hexapawn we can exchange left and right. Exchange top and bottom while leaving the pawns’ directions alone and you have changed everything.

A 1952 film of Claude Shannon’s [Theseus](https://zkm.de/en/artwork/theseus-mouse-with-a-memory) offers a particularly good test of where learning resides. A little mouse feels its way about a maze. After finding the goal it can make an impressively direct return journey. Suppose a collector offers to sell you the educated mouse and proposes to keep the table.

Decline the offer. The switches that keep the record of the journey are underneath the maze. The animal is the part of this machine you can see doing the exploring. The furniture remembers.

Even a repeated journey needn’t be the lesson. W. Grey Walter’s [CORA](https://museum.cs.auckland.ac.nz/rutherfordjournal/article020101.html), a circuit on a workbench, could learn an association. One signal already produced a response. Precede it often enough with a second, at first ineffective, signal and the early signal could eventually call up the response on its own. The effect faded without occasional fresh pairings.

No game has been won. The useful discovery here is that one event foretells another. A reward for a move and a clue to what comes next are different kinds of information.

## Two switches and a lamp

Here is a request that would keep a matchbox manufacturer in business for years. Make a box for every possible picture a camera can take.

Frank Rosenblatt’s [Mark I Perceptron](https://americanhistory.si.edu/collections/object/nmah_334414) had a modest eye by the standards of a phone today. Its [400 light sensors](https://nsarchive.gwu.edu/sites/default/files/documents/5008457/Office-of-Naval-Research-Mathematical-Science.pdf#page=3) were arranged in a square, twenty on a side. Imagine simplifying each little patch of the picture to black or white. The first patch has two possible appearances. Adding the second doubles the number of pictures to four. Every new patch doubles it again. By the twentieth patch we have passed a million pictures. We have dealt with one row.

Let’s try a different arrangement. Give each patch a vote, with a dial to set how much its vote counts. Whenever that patch lights up, add its vote to a running score. A vote can count against a proposal as well as for it. Once we know the settings of the dials we can score a picture we have never seen before.

The lab’s **Perceptron** pares this idea down to two switches, A and B, and a lamp. The Mark I had 512 intermediate units between its eye and its responses. Here we can do the arithmetic on our fingers.

![Switch A contributes one point when on, switch B contributes one point when on. The bias contributes minus two on every trial. Both switches on give a score of zero and light the lamp.](figures/votes.png)

Write **1** for on and **0** for off. The amount a switch contributes when on is its **weight**. A third dial, the **bias**, gives the score a head start or a handicap on every trial. The lamp lights at zero or above. We call this dividing value the **threshold**. Zero counts.

Set both weights to +1 and the bias to −2. One switch alone leaves the score at −1. Both together bring it to zero. We have built the rule called **AND**. Turn the bias up one click to −1. Which switches will light the lamp now?

## A correction with a side effect

Either switch will do, and so will both. This rule goes by the name **OR**. We have just programmed two machines by hand. Could the dials find their own settings if we supplied examples of what we wanted?

Choose **AND** and press **Reset dials**. All three dials read zero. Before touching **Teach one**, predict the lamp’s answer when both switches are off. Remember the bargain we made about zero.

It lights. We wanted darkness. The desired answer to an example is its **label**. Learning with this kind of answer key is called **supervised learning**. The label is 0 and the machine answered 1. Subtract the answer from the label and the correction is −1.

Move the bias by the correction. Move the weight of every switch that was on by the same amount. Leave the others alone. A correct answer makes the correction zero. Try **Teach one** four times, checking your dials against these after each press.

| Switches A, B | Answer | Label | Weight A after | Weight B after | Bias after |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0, 0 | 1 | 0 | 0 | 0 | −1 |
| 0, 1 | 0 | 0 | 0 | 0 | −1 |
| 1, 0 | 0 | 0 | 0 | 0 | −1 |
| 1, 1 | 0 | 1 | +1 | +1 | 0 |

After the first press, only the bias moved. After the fourth, both switches were on, so all three dials went up. The machine has finally lit the lamp for the right occasion. Now try the first question again in your head.

Oh dear. The bias is back at zero. Both switches off will light the lamp too.

There is a price to sharing a dial. A change in the bias affects the score for every picture, even one the machine has yet to see.

With the matchboxes we could tell the pupil who won. Here we can say what the answer should have been on each occasion. The four pairs on the screen, each with its label, make up our **training set**.

Press **Auto-train**. With the lab’s usual order, starting from zeros takes eighteen examples in all. You should finish at +2, +1, −3. Our hand-built answer was +1, +1, −2. Can a pair of switches tell the two sets of dials apart? Check all four pairs. Both sets light the lamp only when both switches are on.

## The job no amount of practice will do

Picture a staircase with one switch at the foot and another at the landing. You want either person to be able to change the state of the light. One way to arrange this is for the lamp to light when the switches disagree. With exactly one switch up, the answer is yes. With both up or both down, the answer is no. This is **exclusive OR**, or **XOR**.

Choose **XOR** and press **Auto-train**. The machine stops after forty examples. If we let it work through the night, would the problem be solved by breakfast?

![On the left a straight line separates the single yes for AND. On the right the two yes corners of XOR face each other diagonally. The two no corners lie on the other diagonal.](figures/diagonals.png)

On each square, moving right turns A on. Moving up turns B on. A straight line can fence off the one yes corner for AND. Try doing it for the two yes corners of XOR. You may tilt your ruler any way you please.

There is a lovely way to be sure you have tried every tilt. Draw a thread between the two yes corners. A straight cut that leaves both ends on the yes side must leave their midpoint there too. Run a second thread between the no corners. Its midpoint has to be on the no side. The two midpoints are the same spot.

Why must the cut be straight? Each step to the right adds the same weight A wherever you start. Each step upward adds the same weight B. That makes the score a flat, tilted tabletop. The waterline across a flat board is straight. A level board gives the same verdict everywhere.

We have learned something about the *machine* from an experiment in which the machine failed to learn. Forty examples gave us grounds for suspicion. The two pieces of thread settled the matter.

## A small committee

Ask two machines about the staircase. One answers OR. The other answers AND. The first tells us whether anyone has raised a switch. The second tells us whether we have gone too far and raised both.

![Both switches feed OR and AND. The last unit starts at minus one, adds the OR answer and subtracts the AND answer. If exactly one switch is up the final score is zero.](figures/committee.png)

Let a third machine take the two answers as its inputs. Start its score at −1. Add one for a yes from OR. Subtract one for a yes from AND. As before, light the lamp at zero or above.

With neither switch up, we stay at −1. With one up we reach zero. With both up we go up a point and straight back down. We have solved [XOR](https://www.deeplearningbook.org/contents/mlp.html) with three machines, each of the very kind we just proved unequal to the job.

The first pair has done something a single dial couldn’t. It has given the last machine a fresh description of the problem. If you drew its square, the two awkward yes cases would now sit on top of each other. Both arrive as the same message, “OR yes, AND no.”

This is a small **neural network**. The units in one layer pass their answers to the next. The first pair is called a **hidden layer**. Hidden from whom? We can see every wire. Yet a list of switch positions and lamp readings says nothing about what happens in between. Many different arrangements inside could give those very same readings.

We picked the dials ourselves on paper. The lab contains just one unit. To train a whole network from the final answer alone, we would need a way to tell the intervening units how to change. If the landing light fails, which of the three members of the committee should lose a point?

The red bead has a new address.

## The pencil in the bookstore

There is a difficulty with the staircase committee. Turn a dial very slightly and the lamp usually stays just as it was. We would like some advance warning that we are getting warmer.

Imagine teaching a pupil to hit a mark on a ruler at +1. A shot at +0.2 lands on the correct side of zero. So does a shot at +0.99. A teacher who can report only “right side” has thrown away a good deal of useful information.

![A number line showing two guesses on the positive side of zero. The distance from 0.2 to the target 1 is 0.8. From 0.99 it is 0.01.](figures/ruler.png)

Bernard Widrow and Ted Hoff’s ADALINE could learn from that distance. Its [learning rule](https://isl.stanford.edu/~widrow/papers/j199030years.pdf#page=3) compares the target with the numerical score before the yes or no decision. With the same inputs, a larger miss calls for a larger adjustment. A common measure of the cost of a mistake, called a **loss**, squares the miss. Overshooting and undershooting by the same amount then cost the same. Missing by twice as much costs four times as much.

Where do you keep a weight that may need to move by a very small amount? [Widrow recalled](https://archive.computerhistory.org/resources/access/text/2014/01/102746758-05-01-acc.pdf#page=20) taking an instrument for measuring electrical resistance into the Stanford bookstore to shop for pencil leads. The first ADALINE had mechanical adjustments. In a subsequent version the researchers could put copper onto a pencil lead or take it off electrically. More copper made it easier for current to pass. The device was called a *memistor*. In principle you could have weighed the lesson.

In many modern networks the internal signals can vary by small amounts too. [Backpropagation](https://www.deeplearningbook.org/contents/mlp.html) works backward through the network to calculate how sensitive the loss is to each weight. A training rule can use those sensitivities to take a small step downhill. Our abrupt on or off committee would give very little guidance of this kind. Building a network that can give the right answer and arranging for it to learn that answer are separate feats of engineering.

## Where the teacher puts a finger

Hang two springs, one below the other. Slip a ring between them. Hold the bottom end at a chosen height and let the ring settle. You have made a machine with an input and an output. Your hand supplies the input. The height of the ring is the answer.

Suppose we want the ring a little higher for that same position of your hand. Touch the ring and lift. That was easy. Now take your finger away.

![In the first arrangement the middle ring settles below a mark. In the second a support lifts it to the mark. After adjustment it settles nearer the mark without help. The ends stay fixed.](figures/springs.png)

What would have to change for the ring to stay up? In an [experiment by Lauren Altman and colleagues](https://arxiv.org/pdf/2311.00170#page=4), each spring had a threaded fitting called a turnbuckle. Turning it changed the length of the assembly at rest. The researchers compared two arrangements. In one the ring could settle freely. In the other they held it where they wanted it. Lifting the ring shortened the upper spring and stretched the lower one. Those differences told the experimenters how to turn the fittings.

This was painstaking work with a ruler and human hands. The apparatus kept its education in the lengths of the fittings. The persuasive evidence came when the helping hand went away.

In 2024 [researchers at the University of Pennsylvania](https://arxiv.org/pdf/2311.00537#page=3) described a way to make the comparison electrically. They built twin networks of transistors. Both received the input. One also had its output constrained by the teacher. Corresponding parts in the two networks shared a tiny store of electric charge, a capacitor. Local circuits compared the voltages across each pair of transistors and added or removed charge, changing how readily the transistors conducted.

The components could do this adjusting themselves. Plot the current against the voltage and you can get a curve. This freedom to bend is just what the flat tabletop lacked. Among the tasks the network learned was XOR. We are back at the foot of the stairs.

## An examination in bad handwriting

Before we put the matchbox away, try one last design problem. A post office wants a machine that can tell a handwritten 6 from a handwritten 9. You ask a hundred people to write the two digits on separate cards. You decide to save half the cards for a test. Which half?

There is a tempting economy. Slip every training card under the camera twice, once upright and once upside down. A free second lesson for every example. In tic-tac-toe we made just such a bargain and saved ourselves a cupboardful of matchboxes.

![A looping six on a card. A half turn makes the same ink look like a nine.](figures/digits.png)

The very trick that saved us then can now give the pupil contradictory instructions. A carefully written 6, turned through half a turn, makes a quite respectable 9.

For a useful first exam, put aside both cards from each of fifty writers. Train on the other fifty. Ask how often the machine names a digit correctly for a person whose handwriting it has never seen. A familiar writer’s second card would give us a less convincing rehearsal for tomorrow’s mail.

The ability to carry a lesson into fresh circumstances is called **generalization**. Precisely which circumstances matter depends on the job. You might insist next on letters written in haste, in pencil, on the backs of envelopes, on a moving train. Each addition says a little more about what you mean by “can read.”

We can now give a working meaning to **machine learning**. We arrange for experience to change something a machine keeps, so that it can get better at a task. We owe ourselves a test to find out whether it did.

Pick up the red bead. Put it back. At once, on a board that has been wiped clean, a corner is a little more likely and an edge a little less. You have reversed one small part of an education. There isn’t a mark on the bead to tell you which game it came from.

The mark is on the odds of the next game.

## Notes for the curious

### The drawers

Donald Michie’s [1963 paper](https://gwern.net/doc/reinforcement-learning/model-free/1963-michie.pdf#page=2) in *The Computer Journal*, volume 6, pages 232–236, shows the boxes and explains the rewards. It reports 287 positions. The lab enumerates its own 304, as in [Oliver Child’s account](https://chalkdustmagazine.com/features/menace-machine-educable-noughts-crosses-engine/) in *Chalkdust*. The lab groups equivalent squares in each position and skips a forced ninth move. An empty box means resignation. The lab refills an exhausted opening so that play can continue.

Martin Gardner’s [“A Matchbox Game-Learning Machine”](https://gwern.net/doc/reinforcement-learning/model-free/1991-gardner-ch8amatchboxgamelearningmachine.pdf#page=4), chapter 8 of *The Unexpected Hanging and Other Mathematical Diversions*, gives the rules on pages 93–94 and describes [NIMBLE](https://gwern.net/doc/reinforcement-learning/model-free/1991-gardner-ch8amatchboxgamelearningmachine.pdf#page=7) on page 96. Gardner kept five convenient mirror copies. The kit uses nineteen boxes and forty-seven slips. On a reflected card exchange A and C at both ends of a move.

### The hardware

[ZKM’s account of Shannon’s filmed demonstration](https://zkm.de/en/artwork/theseus-mouse-with-a-memory) takes you under the maze. Margaret Boden’s [“Grey Walter’s Anticipatory Tortoises”](https://museum.cs.auckland.ac.nz/rutherfordjournal/article020101.html) distinguishes the bench circuit from the mobile animals. The [Smithsonian’s Mark I record](https://americanhistory.si.edu/collections/object/nmah_334414) describes the larger perceptron. For the pencil leads, read pages 20–21 of the Computer History Museum’s [interview with Bernard Widrow](https://archive.computerhistory.org/resources/access/text/2014/01/102746758-05-01-acc.pdf#page=20).

See figure 2 in [Altman and colleagues](https://arxiv.org/pdf/2311.00170#page=4) for the hanging springs. Figure 1 in [Dillavou and colleagues](https://arxiv.org/pdf/2311.00537#page=3) shows the paired electrical networks. For the mathematics of the staircase problem and of learning in layers, see sections 6.1 and 6.5 of Goodfellow, Bengio and Courville’s [Deep Learning](https://www.deeplearningbook.org/contents/mlp.html).

### Repeating the examination

Run `node tools/test-opponents.cjs` in the project folder with Node.js 20 or later. The [script](../tools/test-opponents.cjs) fixes the random sequences for repeatability. Each row gives the results for X in 20,000 test games. Practice games are excluded. The runs sample fresh play from the two strategies in [the lab](../machines.js).

| Practice | Examiner | Wins | Draws | Losses |
| --- | --- | ---: | ---: | ---: |
| None | Random | 12,126 | 2,477 | 5,397 |
| Random | Random | 15,062 | 2,113 | 2,825 |
| Tactical | Random | 15,339 | 2,285 | 2,376 |
| None | Tactical | 1,941 | 4,779 | 13,280 |
| Random | Tactical | 2,863 | 7,191 | 9,946 |
| Tactical | Tactical | 11,105 | 7,803 | 1,092 |
