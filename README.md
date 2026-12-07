# opencode-alert-sound

An [OpenCode](https://opencode.ai) plugin that plays a notification sound when an agent finishes a task, so you can
look away from the terminal and still know when a turn is done.

- Plays on both successful and failed executions.
- Plays once per finished turn, even when OpenCode loads the plugin in several locations.
- Skips subagent sessions by default, so one completed task makes one sound.
- Uses the first available system player; no extra dependency.
- Ships a soft four-note ascending chime (`assets/notify.wav`, peak −18 dBFS) so it stays comfortable on
  headphones; replace it with your own file, or re-level it with
  `ffmpeg -i in.wav -af volume=-24dB -c:a pcm_s16le assets/notify.wav`.

## Install

Add the plugin to `~/.config/opencode/opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["opencode-alert-sound"]
}
```

From a local checkout, point at the directory instead:

```json
{
  "plugins": ["/home/me/opencode-alert-sound"]
}
```

OpenCode reloads plugins when the config changes. `/reload` forces it.

## Options

Pass options with the object form:

```json
{
  "plugins": [
    {
      "package": "opencode-alert-sound",
      "options": {
        "sound": "/home/me/sounds/done.wav",
        "onlyMainSession": true
      }
    }
  ]
}
```

| Option            | Type    | Default              | Description                                                        |
| ----------------- | ------- | -------------------- | ------------------------------------------------------------------ |
| `sound`           | string  | bundled `notify.wav` | Absolute path to the audio file to play.                           |
| `onlyMainSession` | boolean | `true`               | Skip subagent sessions. Set `false` to also hear subagent finishes. |

Two executions closer than 1 second apart play one sound.

## Players

The plugin starts the first command that exists, in this order:

| Platform | Commands                                                                     |
| -------- | ---------------------------------------------------------------------------- |
| Linux    | `paplay`, `pw-play`, `aplay`, `ffplay`, `canberra-gtk-play`                  |
| macOS    | `afplay`                                                                     |
| Windows  | PowerShell `System.Media.SoundPlayer`                                        |

Any WAV file works with the Linux players. On macOS and Windows, use a format the player supports (WAV is safe).

## Disable

Remove the entry from `plugins`, or disable it inline:

```json
{ "plugins": ["-opencode-alert-sound"] }
```

## Development

```sh
npm test
```

Point `plugins` at the checkout, then run `/reload` or restart OpenCode. To check playback directly:

```sh
node -e "import('./src/sound.js').then(m => m.playSound('./assets/notify.wav'))"
```

## License

MIT
