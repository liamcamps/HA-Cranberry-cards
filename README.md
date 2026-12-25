# HA Cranberry cards

Custom cards for the [Cranberry theme](https://github.com/liamcamps/HA-Cranberry-theme). Only things that Bubble Card can't do live here.

## Cranberry hero

One big card that shows the most important thing at home right now, with a few smaller labels for the rest.

![Hero in light mode](images/hero-light.png)
![Hero in dark mode](images/hero-dark.png)

By default it checks these in order:

1. Safety: smoke, leaks, gas
2. Doors and windows that are open
3. Calendar events that start soon
4. Finished chores, such as the washing
5. Calendar events for tomorrow
6. Lights that are on (as a headline only when nobody is home)

If there is nothing to report, it says "All good at home".

### Install

1. In HACS, open the menu at the top right and choose **Custom repositories**.
2. Add `https://github.com/liamcamps/HA-Cranberry-cards` with type **Dashboard**, then download it.
3. Refresh your browser.
4. Edit your dashboard, choose **Add card**, open the **By card** tab and search for **Cranberry hero**.

The icons are Lucide by default and need the [Lucide integration](https://github.com/karlis-vagalis/hass-lucide-icons). Without it, the card uses the matching built-in icons.

### Settings

Everything is in the visual editor. You never need YAML.

- **Show an example** previews each situation, which helps while you have no devices yet. Set it back to **Off** afterwards.
- **What to show** sets the order. Remove anything you never want to see.
- Each group has its own entities, texts, icon, colour and button.
- **Look** sets the date, shadow, number of small labels and fluted glass strength, with separate values for phones.

There are no size settings. The card is as tall as its content, and when cards stand beside it, both sides take the larger height. In a sections view, give the hero a narrower width under **Layout** to make room for cards beside it.

Texts can contain `{name}`, `{time}`, `{duration}`, `{minutes}`, `{count}` and `{names}`, so you can write them in any language.

## Styling for Bubble Card

This file also gives [Bubble Card](https://github.com/Clooos/Bubble-Card) the two modules that the Cranberry dashboard uses, each time a page loads. You don't have to import them, and they update together with the cards.

- **Cranberry** gives active cards the right text and icon colours. It applies to every Bubble Card. To skip one card, open its **Modules** section and turn off **This card**.
- **Cranberry tile** makes the square tiles beside the hero. You choose the layout and colour in the card's **Modules** section.

Changes to the code of these two modules are replaced on the next page load. If a Bubble Card update ever breaks this, import the files from [bubble-modules](https://github.com/liamcamps/HA-Cranberry-theme/tree/main/bubble-modules) by hand.

## Good to know

- The card shows the name of the entity. A door sensor called "Back door" gives "Back door is open".
- For finished chores, use an entity that turns `on` or gets a state such as `done`. You can change that list of states.
- "Remind me later" and "Done" are remembered per device, so hiding something on your phone doesn't hide it on the tablet. If the chore is a toggle helper (`input_boolean`), "Done" turns the helper off, which clears it everywhere.
