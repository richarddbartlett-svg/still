# Still

Follow a film on a separate screen with subtitles on your phone. Still shows the full dialogue and can read just the translated lines through your headphones. You synchronise it by listening for a line and lifting your thumb when the actor starts speaking. It uses no microphone.

## Try it

Download the source, unzip it and open **index.html** in a browser. Choose **Quick test** for a 45-second original scene. Turn on **Spoken translations** to hear two lines at 00:08 and 00:26.

For local development, run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and open [localhost](http://127.0.0.1:8000). There is no build step. For a phone, use an HTTPS static host to get the best support for screen wake lock and persistent storage.

## Show every line and hear only the translations

Imagine watching a film in English with a few scenes in another language. You want to see every line so you can sync your phone to the actors, but you only need a voice for the bits you cannot understand. Use **two English subtitle files for the same film**.

| File | What to look for | How Still uses it |
| --- | --- | --- |
| **Full English** | All dialogue, including English translations of the foreign-language scenes. Look for an English or full English SRT. | Displays every entry. Its timestamps set the clock for both text and speech. |
| **Forced English** | A shorter file, often labelled “forced”, “foreign parts only” or “translations only”. It should contain just the lines you want spoken, in English. | Supplies the words to read aloud. Still finds them in the full file and speaks them at the full file’s times. |

Open the files in a text editor if the names are unclear. Find a translated sentence in the short file and check that the longer file contains it alongside ordinary English dialogue. Prefer the same cut and translation. The two sets of timestamps can differ.

### Set up your film

1. Unzip both files. Use plain `.srt` files under 4 MB each. Connect headphones before testing audio.
2. Open **Your film**. Beside **English dialogue**, tap **Browse** and choose the **full** file. Check the line count and last subtitle time. You can already play the visual subtitles at this point.
3. Tap **Spoken translations · Off**. Under **Forced English**, tap **Browse** and choose the **shorter** file. Still matches the lines automatically. You don't need to merge the files or adjust the second file's timestamps.
4. Check the **matched** count. Turn on **Read translations only**, tap **Test voice** to check your headphones, then tap **Done**. Confirm that the main screen says **Spoken translations · On**.
5. Tap **Start film**. English dialogue appears silently. Matched translations appear on screen and are spoken. **Blackout** hides the text while the voice continues. Tap anywhere to restore the text.

Still generates the voice during playback. It does not create an MP3 or a new SRT. You can turn speech off at any time and keep the full subtitles. After a reload, turn speech back on.

### Try both files in 45 seconds

The [examples](examples/) folder contains an original scene. Follow the steps above using [after-sunset.full.en.srt](examples/after-sunset.full.en.srt) first and [after-sunset.forced.en.srt](examples/after-sunset.forced.en.srt) second. Use **Your film** to practise importing both files. **Quick test** skips the import.

Expect **2 of 2 entries matched**. The second file deliberately runs 30 seconds late so you can hear which clock wins.

| Time on the full clock | What appears on screen | What you hear from Still |
| --- | --- | --- |
| 00:00 | The tide is coming in. | Silence |
| 00:08 | Meet me by the last blue lamp. | The same line, even though the forced file says 00:38 |
| 00:14 | Can you see it from here? | Silence |
| 00:26 | Leave the basket on the shore. | The same line, even though the forced file says 00:56 |

All nine lines appear. Only those two are spoken. **Test voice** previews the first spoken line immediately, so use **Start film** to check timing.

### If the result sounds wrong

- **Too few matches:** Check that the full file includes the translations. Still compares the text in order and can join up to three consecutive full entries. Different wording, missing translations and ambiguous repeats can leave lines silent. Try a closer pair or edit a copy of the forced file to match the wording in the full file.
- **The voice reads ordinary English:** Check the shorter file. Still uses its contents to decide what to speak. It does not listen to the film or detect the language. Remove any lines you want to keep silent, then reload the shorter file under **Forced English**.
- **No voice:** Check the match count, the switch, media volume and headphone output. If speech is unavailable, try a browser and device with English speech synthesis.
- **Both text and speech are early or late:** Adjust the shared clock using the controls below. Changing the timestamps in the short file will not fix sync.

## Sync with the actors

1. Hold the subtitle area to freeze the clock and see surrounding lines. Slide up for later lines or down for earlier ones. Wait on a recognisable line and lift your thumb as you hear it.
2. If the words appear late, tap **+0.5s**. If early, tap **−0.5s**. Tap the subtitle area to open the menu. Tap the clock to jump to a time.
3. If timing shifts later in the film, repeat the hold-and-release gesture. A new line selection resets the half-second adjustments.

On a keyboard, use Space to pause, the left and right arrows to adjust timing, B for blackout and Escape to leave the player. A screen wake lock depends on the browser and power settings. Locking the phone or changing apps can interrupt speech.

## Dune shortcuts

**Part Three** is an optional shortcut for *Dune: Part Three*. Selecting it downloads a checked English edition from [The Subtitle Database](https://thesubtitledb.org/subtitle/14267406-dune-part-three-en) and saves it in this browser when storage permits. The app maps 193 spoken entries using [the forced edition](https://thesubtitledb.org/subtitle/14272225-dune-part-three-en). The source is unofficial and availability and timing can change. Select Part Three before leaving home. Its quick test runs from 17:20 to 18:05.

Two known *Dune: Part Two* editions have translation cue maps. Open your own 1,285- or 1,287-line full SRT under **Your film**. Recognition checks the content and timings as well as the line count. If Still recognises your file and reports spoken lines, the second file is optional. Other editions can use the general two-file matcher.

## Privacy and limitations

No film or film subtitle files are bundled. Local files are parsed in the browser. The optional Part Three download contacts a third party. Speech uses the device's speech synthesis service, which may process text online. Test audio routing before playback. Speech defaults to off on reload. Only use subtitles you are entitled to use and follow the venue's rules.

## Development

Run `node --test` with a current Node.js installation. Tests use original examples and require no network or dependencies. The parser and timeline are in `engine.js`, matching in `translations.js`, and the playback controls in `player.js`. The app uses plain HTML, CSS and JavaScript.
