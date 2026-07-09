# FLOWMUX import

The generated bundle indexes but does not copy the uploaded `FLOWMUX.zip` videos.

Import videos locally:

```bash
python3 tools/import_flowmux.py /path/to/FLOWMUX.zip --out media/flowmux --mode extract
```

This writes:

```text
media/flowmux/index.json
media/flowmux/*.MP4
```

Then run `python3 server.py`, open the dashboard, and click **Load FLOWMUX manifest**.

`--mode symlink-or-extract` extracts from zip because zip members cannot be symlinked directly. The flag is present so future workflows can symlink from an already-extracted FLOWMUX folder.
