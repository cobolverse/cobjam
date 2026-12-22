# cutlass (vendored)

[cutlass](https://github.com/cobolverse/cutlass) runs the unit tests in
`tests/unit/*.cut`. It is one Python file with no dependencies, so it is
vendored here: the tests run offline, and every clone runs the same version.

- Source: <https://github.com/cobolverse/cutlass>
- Commit: `3d15d85750699ce77873984a92d46865731c84d287704828f99e5634a1eda27c`
  (cobolverse/cutlass#4, which lets it test programs with LOCAL-STORAGE)
- License: MIT (`LICENSE`, beside this file)

Don't edit `cutlass.py` here; fix it upstream, then run `make update-cutlass`,
which fetches the newest commit and rewrites this file. The same commit is in
`project.yaml` under `toolchain.cutlass`, and `make check-standard` fails if the
two disagree.
