{
  description = "soundcloud-client dev environment (NixOS)";

  # Same branch the system is built from, so most packages come from the shared cache.
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.11";

  outputs = { self, nixpkgs }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs { inherit system; };

      # Libraries the prebuilt Electron 32 (downloaded by npm) and onnxruntime-node
      # load at runtime. nix-ld is already enabled in the system config; it reads
      # this list from NIX_LD_LIBRARY_PATH, so nothing is added system-wide.
      electronLibs = with pkgs; [
        stdenv.cc.cc.lib
        glib
        gtk3
        pango
        cairo
        gdk-pixbuf
        atk
        at-spi2-atk
        at-spi2-core
        nss
        nspr
        cups
        dbus
        expat
        libdrm
        libgbm
        mesa
        libGL
        vulkan-loader
        libxkbcommon
        libx11
        libxcb
        libxcomposite
        libxdamage
        libxext
        libxfixes
        libxrandr
        libxrender
        libxi
        libxcursor
        libxtst
        libxscrnsaver
        libxshmfence
        libxkbfile
        alsa-lib
        libpulseaudio
        systemd
        libsecret
        libnotify
        libayatana-appindicator
        zlib
      ];
    in
    {
      devShells.${system}.default = pkgs.mkShell {
        packages = with pkgs; [
          # Not 26: there extract-zip 2.0.1 stops after the first folder of the
          # Electron zip and exits 0, so npm ci leaves an Electron with no binary.
          nodejs_24

          # Toolchain for native modules built from source (abstract-socket -> MPRIS).
          # The project's node-gyp 9 still imports distutils, gone since Python 3.12;
          # setuptools brings it back.
          (python3.withPackages (ps: [ ps.setuptools ]))
          gnumake
          pkg-config

          # electron-builder: AppImage needs mksquashfs, the Windows exe needs Wine.
          squashfsTools
          wineWow64Packages.stable
        ];

        # NIX_LD itself is already set system-wide by programs.nix-ld.
        NIX_LD_LIBRARY_PATH = pkgs.lib.makeLibraryPath electronLibs;

        # onnxruntime-node's postinstall would fetch ~284 MB of CUDA providers on a
        # machine with nvidia, and electron-builder would pack them into the AppImage.
        # The player runs the model on CPU; skip it, as npm 12 did on the old machine.
        ONNXRUNTIME_NODE_INSTALL = "skip";

        # The NixOS session exports ELECTRON_OZONE_PLATFORM_HINT=wayland. Electron 32
        # on Wayland here loses its GPU process (exit 139, gbm SCANOUT errors), WebGL
        # is gone and the night sky canvas is left as a 300x150 box in the corner.
        # Under XWayland the GPU works (radeonsi). Same choice the system package makes.
        ELECTRON_OZONE_PLATFORM_HINT = "x11";

        shellHook = ''
          echo "soundcloud-client dev shell: node $(node -v), npm $(npm -v)"
        '';
      };
    };
}
