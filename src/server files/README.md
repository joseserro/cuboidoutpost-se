# Server Setup Guide (Minecraft 1.20.1)

Cuboid Outpost: Splendor Edition 3.x runs on **Forge 1.20.1-47.2.20** (or a later 47.x build) with **Java 17**.

1. Install the Forge server. Server hosts usually let you pick the version. To do it yourself, download the [Forge 1.20.1 installer](https://files.minecraftforge.net/net/minecraftforge/forge/index_1.20.1.html) and run:

   ```sh
   java -jar forge-1.20.1-47.2.20-installer.jar --installServer
   ```

   This creates `run.bat`, `run.sh`, `user_jvm_args.txt` and a `libraries` folder.
2. Copy the contents of this ZIP file (the `config`, `defaultconfigs`, `kubejs` and `mods` folders and the rest) into the server folder.
3. Set the memory in `user_jvm_args.txt`, for example `-Xmx8G` (6 GB at the very least).
4. Start the server with `run.bat` (Windows) or `run.sh` (Linux/macOS). The first start stops to ask you to accept the [Minecraft EULA](https://aka.ms/MinecraftEULA): set `eula=true` in `eula.txt` and start it again.

You don't need to set a `level-type`. The pack's support mod (cuboidmod) generates the Cuboid Outpost world by itself.

## Recommended `server.properties` settings

```
allow-flight=true
difficulty=2
max-tick-time=-1
view-distance=8
```

- `allow-flight=true`: several things in the pack let you fly; without this, the server may kick players for flying.
- `difficulty=2`: normal difficulty, which the pack is designed for.
- `max-tick-time=-1`: stops the server watchdog from killing the server while it generates large structures or many chunks.
- `view-distance=8`: the recommended maximum. Lower it to 6 or 7 if the server lags.

## Existing worlds and Spice of Life

The Splendor Edition Spice of Life settings (up to 20 extra hearts) are in `defaultconfigs/solcarrot-server.toml`, which Forge only copies into **new** worlds. For an existing world, stop the server and copy that file over `world/serverconfig/solcarrot-server.toml`.
