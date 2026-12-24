/* What the house says. */
(function (root) {
  "use strict";
  var IG = root.IG = root.IG || {};

  IG.TASKS = [
    { id: "sweep", label: "Sweep", options: [
      { tag: "floor", label: "The floor", hint: "corners and all" },
      { tag: "step", label: "The front step", hint: "and the path to the gate" }] },
    { id: "light", label: "Light lamps", options: [
      { tag: "onelamp", label: "One lamp", hint: "low, on the table" },
      { tag: "lamps", label: "Every lamp", hint: "you'll see it from the road" }] },
    { id: "cook", label: "Cook", options: [
      { tag: "soup", label: "Soup", hint: "whatever there is" },
      { tag: "bread", label: "Bread", hint: "you can smell it from the gate" },
      { tag: "sweet", label: "Something sweet", hint: "with too much sugar" }] },
    { id: "sing", label: "Sing", options: [
      { tag: "oldsong", label: "An old song", hint: "all the verses" },
      { tag: "silly", label: "A silly one", hint: "a bit loud" },
      { tag: "hum", label: "Just hum", hint: "no words" }] },
    { id: "sit", label: "Sit still", options: [
      { tag: "window", label: "By the window", hint: "and notice who's about" },
      { tag: "hearth", label: "By the stove", hint: "and let the house settle" }] }
  ];

  IG.DID = {
    floor: ["You sweep the floor, and then the bit you always pretend not to see.", "You sweep. The dust goes out of the door in a line, like people leaving a theatre.", "You sweep the corners. One spider is asked to move, and moves, and moves back.",
      "The broom knows the way by now. You more or less go along with it."],
    step: ["You sweep the step, then the path, then a little of the road, to be friendly.", "You sweep the step. It's a small thing, a clean step. It says that somebody thought of your feet.", "You sweep as far as the gate and stand there a minute with the broom."],
    onelamp: ["You light one lamp and turn it low. The room comes in close around it.", "One lamp. The corners stay where they are.", "You light the small lamp. It makes a circle about the size of two people."],
    lamps: ["You light every lamp there is. From the road the house must look like a party, or a ship.", "You go round with the taper until you've run out of dark.", "Every lamp. The windows lay long yellow mats out on the grass."],
    soup: ["You make soup. It starts as an onion and gets ideas.", "You put on a soup and let it think.", "Soup. You taste it, and add something, and taste it, and take the credit."],
    bread: ["You bake. The house smells the way houses smell in stories.", "You knead until your shoulders come down. Then you bake what's left.", "The loaf comes out lopsided and very pleased with itself."],
    sweet: ["You bake something with far too much sugar in it, and then sugar the top.", "You make small cakes. There were twelve. There are eleven.", "Something sticky is cooling on the sill. You've licked the spoon, and the other spoon."],
    oldsong: ["You sing an old one, all the verses, even the one about the sheep.", "You sing the slow song. You don't know who taught you. Somebody did.", "You sing it through. The last line is lower than you remember, or you are."],
    silly: ["You sing the one about the bishop and the wheelbarrow. You do the actions.", "You sing something ridiculous at the top of your voice. The saucepans join in.", "You make up a song about the kettle. It has a surprising second act."],
    hum: ["You hum. It isn't any tune. It's just where your breath was going anyway.", "You hum while you put things straight, and forget that you're humming.", "A low hum, mostly in the ribs. The table picks it up."],
    window: ["You sit by the window and let your eyes get used to it.", "You sit at the window with your hands in your lap, not waiting. Just facing that way.", "You sit and look out until you've stopped looking for anything.", "You put your forehead on the glass. It's cool, and there's a road on the other side of it.", "You sit by the window. For a while there's only you in it. Then you get out of the way.", "You breathe on the pane, draw a small house, and look out through the door of it."],
    hearth: ["You sit by the stove. After a while the house stops ticking, and so do you.", "You sit down. You'd got as far as standing up again when you noticed, and sat.", "You sit still. It's harder than sweeping. Then it isn't.", "You sit by the stove and listen to the walls come down off their toes.", "You do nothing, by the stove, for an hour. You do it quite well."]
  };

  IG.ABOUT = {
    floor: "The floor is swept, even the corners.",
    step: "The step is clean, and the gate's not locked.",
    onelamp: "There's one lamp lit.",
    lamps: "All the lamps are lit. You can't miss it.",
    soup: "There is soup, and too much of it.",
    bread: "There's bread, just out.",
    sweet: "There's something sweet. I may have overdone it.",
    oldsong: "I've been singing the old song. I could use a second voice.",
    silly: "There will be singing. I can't promise it'll be good.",
    hum: "It's only me here, humming.",
    still: "It's quiet here. We needn't talk.",
    dust: "I haven't swept. I hope you don't mind.",
    dark: "I haven't lit the lamps. It's nice like this.",
    idle: "I haven't got everything done.",
    honest: "I'm on my own tonight, and I'd like some company."
  };

  IG.CLOSE = [
    { id: "open", text: "Come if you like.", cost: 2, hint: "a quiet letter" },
    { id: "glad", text: "I'd be so glad to see you.", cost: 3, hint: "a warmer one, and it carries further" },
    { id: "please", text: "Please. It has to be tonight.", cost: 5, hint: "the whole street will hear this one" }
  ];

  IG.TO = [
    { id: "any", label: "Whoever's passing" }, { id: "river", label: "The rivers" }, { id: "wind", label: "The winds" },
    { id: "ancestor", label: "The ancestors" }, { id: "god", label: "The small gods" }];

  IG.OPENERS = [
    "You keep a house at the edge of a town. Past your gate the road gives up and becomes grass. It's evening, and there are a few hours to get ready.",
    "Evening again. The house looks at you, and you look at the house.",
    "The light's going. You put the kettle on before you've decided whether you want any.",
    "Down in the town the lamps come on in no particular order.",
    "You find one shoe under the table and don't enquire.",
    "The road's empty in both directions. It generally is, just before it isn't.",
    "The house creaks once, all over, like someone sitting down.",
    "You've got a few hours, and a broom, and nowhere to be.",
    "Someone in the town is practising the trumpet. They're getting better, or you are.",
    "The hills have gone the colour of a plum.",
    "A hadeda goes over, complaining about something that happened years ago.",
    "You wind up the evening, more or less, and let it go.",
    "There's a warm patch on the wall where the sun was. You put your hand on it.",
    "The grass beyond the gate moves, and then thinks better of it.",
    "You open the door for a while, just to let the two sides look at each other.",
    "You had a plan for tonight. It was a good plan. You'll remember it in the bath.",
    "First star, or a lamp on the hill. You wish on it either way."
  ];

  /* what the guests left, getting on with things */
  IG.HOUSE = {
    water: "The basin's full to the brim and perfectly still. It's looking at the ceiling with great contentment.",
    pebbles: "The pebbles on the sill have changed places again. The grey one's been promoted.",
    cool: "A cool breath comes up through the boards. The milk will be good for days.",
    wishes: "The jar of wishes is glinting. One of them, you think, has more or less come true.",
    sand: "There's a paw print in the sand on the threshold, and beside it, your own.",
    mark: "You stand against the blue line on the wall to see how tall you are. As tall as a promise, near enough.",
    chime: "The keys under the eaves turn over in their sleep.",
    curtain: "The new curtain breathes in, and out. You notice you're keeping time with it.",
    salt: "You put your ear to the dish of salt. High tide.",
    hush: "You tap the jar of hush. It doesn't make a sound, but it does it beautifully.",
    vane: "The weathercock has been pointing at the same cloud all afternoon. He's very taken with it.",
    blanket: "Someone's folded the blanket on the chair. It might have been you.",
    pen: "The better pen is lying very straight, next to the paper, not saying anything.",
    spoon: "You stir your tea with the spoon that came home.",
    chair: "The second chair has been pulled out again. You say, well, sit down then, and feel better.",
    door: "You open the door, and shut it, and open it, for no reason except how well it goes.",
    pot: "The copper pot's too big for one. You've stopped noticing that it's a hint.",
    frame: "You say good evening to the empty frame. It's less empty from the side.",
    stair: "You come up the front step without looking. It's there. They both are.",
    buttons: "All the buttons slide to the near side of the jar as you come in.",
    ember: "The coal at the back of the stove is still going. You didn't doubt it. You did check.",
    lantern: "The lantern by the door came on by itself, a little early, in case.",
    frog: "The frog by the step has given his note. It's evening, then.",
    clock: "The clock says thirteen. You take it at its word.",
    rack: "The letters in the rack are all asleep, with their corners tucked in."
  };

  IG.SENT = ["You put the letter under a stone on the gatepost, where the evening can get at it.", "You hold the letter out of the window until something takes it.", "You read the letter aloud at the gate, once, and fold it up.", "You float the letter in the ditch. It goes the right way, or at least it goes.",
    "You leave the letter on the wall. When you look again there's only the wall.", "You fold the letter into a boat, then into a bird, then just in half, and post it under the hedge.", "You give the letter to the road. It seems the right one to ask.", "You let go of the letter at the top of the path. It walks the first bit."];
  IG.KEPT = ["You leave the pen where it is. The door's on the latch.", "No letter. You leave the page as white as you found it.", "You don't write. You push the door to, not quite shut.", "You get as far as the drawer with the paper in it, and find you're only looking for string.", "No letter tonight. The house gives a small creak, like someone loosening a belt.", "You let the pen lie. It rolls a little, and settles.", "You put the paper away. It's surprising how much table there is."];
  IG.WAITING = ["The kettle ticks. The road is grey, then blue, then only a sound.", "It gets properly dark. You move the cup an inch to the left.", "A moth. A dog, a long way off. The hour goes round.", "It's mostly just sitting with your face towards the door.", "You straighten a thing that was straight. The fire says something to itself.", "One lamp after another goes on in the town, and one after another goes off.", "You try the chair from the other side. It's a different room from there.", "Somewhere a gate shuts. It isn't yours. It's a nice sound all the same.", "You think about nothing, and then about cheese, and then about nothing.", "The grass outside lies down, and gets up again."];

  /* spoken once each, when they first matter */
  IG.HINTS = {
    echo: "The house has begun to echo a little. It does that when letters go out night after night. A night with the pen left alone would settle it.",
    loud: "The house is so full of your own voice that you have to raise it to think. Nobody could find the door through this. It'll pass, if you let it.",
    unknown: "Nobody out there knows about the house yet. It might be worth writing to someone, just so that they've heard.",
    way: "Someone knows the way to your door now. One quiet evening you could try leaving the pen where it is.",
    same: "You know this evening by heart. So do the people who come for it. Somebody else might come for a different one.",
    near: "It's odd how often there's somebody on the road these days. You've hardly been writing."
  };

  /* Nights with no guest. The first eight belong to the cat. */
  IG.CAT = [
    "Nobody came. That happens to good houses. When you went to shut the gate there was a cat on the wall across the road, not looking at you.",
    "No one tonight. The cat was on your side of the road this time. It still wasn't looking at you, but from a good deal closer.",
    "Nobody came. The cat was on the gatepost. You said good evening. It shut one eye, which from a cat is a speech.",
    "No guests. You left the door open a hand's width and pretended to read. When you turned the page there was a cat on the step, pretending to be a cat on somebody else's step.",
    "Nobody knocked. The cat came in as far as the mat. It looked at the table, the stove and you, in that order, and went out again. You believe you've been inspected.",
    "Nobody came. Well. The cat came, and lay down on the rug with its back to you. You didn't call it. You'd like that noted.",
    "No guests tonight. The cat had your chair. You sat on the floor and the two of you watched the stove. It was a good programme.",
    "Nobody came, and it took you until bedtime to notice, because there was a cat asleep on your feet and you couldn't get up."
  ];
  IG.QUIET = [
    "Nobody came. You ate by yourself, at the table, off a proper plate.",
    "No one tonight. You read forty pages, and dreamed the rest.",
    "Nobody came. The house didn't seem to mind. It had you in it.",
    "No guests. The cat brought you a leaf. It was a very good leaf, and you said so.",
    "Nobody knocked. You mended the thing you'd been walking around since the winter.",
    "No one came. It rained somewhere else, and you listened to it.",
    "Nobody tonight. You danced a bit, in the kitchen, badly, and nobody saw, and that was the good part.",
    "No guests. You went to bed early with the window open, and the night came in and sat on the end of it.",
    "Nobody came, so the evening was all yours. You used every bit of it on nothing.",
    "No one tonight. You laid the second cup anyway, and in the morning you washed it anyway."
  ];
  IG.AFTERPASS = ["They'll know the way another time.", "It isn't a no. It's a not tonight.", "You left the lamp a little longer than you needed to, in case.", "You weren't wrong to ask.", "Somebody came as far as the gate. That's most of the way.", "The kettle was hot, so you had the tea."];
  IG.LOUDPASS = {
    river: ["Somebody wet came right up to the gate, and stood listening to all the letters still ringing in the walls, and flowed on.", "There's a damp curve in the road where somebody turned aside. All those letters were still talking at once.", "Someone was coming up through the grass. The house called out to them, and called out again, and they lost their thread and went home."],
    wind: ["Somebody blew up the path, met the noise of the house coming the other way, and went round.", "Someone tried to get a word in at the window. The house was still reading its letters out.", "The hedge leaned towards you, and then away. There wasn't room on the path for a wind and all that asking."],
    ancestor: ["Someone old-fashioned stood at the gate with their hat in their hand. They couldn't make themselves heard over the house.", "Somebody coughed, politely, in the lane. They were waiting for the house to finish speaking. It didn't.", "Someone who used to live here came to the gate. They said they remembered it quieter, and that they'd look in another time."],
    god: ["Someone small knocked. You found the marks low down on the door. With the house ringing like that you hadn't heard.", "There's a tiny pair of footprints on the path, with a tiny pair of hands pressed over where the ears would be.", "Somebody little got as far as the mat. It's hard to be small in a loud house. They've left a crumb, to say no hard feelings."]
  };
  IG.MORNING = ["Morning. The chairs are still warm.", "Morning. There's one more cup to wash than usual.", "In the morning the room is a little bigger, or it only feels as if it is.", "Morning comes in without knocking, as it always has.", "In the morning you find you've slept."];
  IG.MORNINGEMPTY = ["Morning. The house is still here, and so are you.", "Morning. The step's dry and the light is good.", "In the morning everything's where you left it, which is a kind of company.", "Morning. A bird's going on about something.", "Morning, and a clean page, which you leave clean."];

  IG.NOISE = ["hushed", "hushed", "quiet", "quiet", "murmuring", "humming", "humming", "noisy", "ringing", "ringing", "ringing"];
  IG.KINDS = { river: "Rivers", wind: "Winds", ancestor: "Ancestors", god: "Small gods" };

  IG.FINALE = {
    dusk: "There's something about the road this evening. It's lying very straight, like a cloth that's been laid.",
    pages: [
      ["You sit down to write. You've got as far as the word To.", "You stop. You try to think who. You find that you aren't lonely, particularly. You were only going to write because it's what you do.", "You put the pen down."],
      ["There's a knock at the door."]
    ],
    river: "The rivers come first, because it's downhill.",
    wind: "Then every door in the house opens, and it's the winds.",
    ancestor: "The ancestors were here already, it turns out. They've only been waiting for the chairs.",
    god: "And the small gods, about your ankles, all talking.",
    close: [
      "You didn't call a single one of them.",
      "The house is as full as it can hold, and it's quiet. It's the quiet you get underneath a lot of people being happy. Someone's found the bread. Someone's humming, and someone else has the tune.",
      "The cup you're holding is warm. You can't think who gave it to you. You go and stand by the door, not to watch for anyone. It's just a nice place to stand.",
      "There's a cat in your chair. Nobody called that, either."
    ],
    end: "The page is still on the table. To, it says. In the morning you'll fold it up and put it under the short leg."
  };
  if (typeof module !== "undefined") module.exports = IG;
})(typeof window !== "undefined" ? window : globalThis);
