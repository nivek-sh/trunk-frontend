{
  description = "Entorno de desarrollo de Trunk Frontend";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

  outputs =
    { nixpkgs, ... }:
    {
      devShells = nixpkgs.lib.genAttrs [
        "x86_64-linux"
        "aarch64-linux"
        "aarch64-darwin"
      ] (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
          nodejs = pkgs.nodejs_26;
          pnpm = pkgs.pnpm_10.override { nodejs-slim = nodejs; };
        in
        {
          default = pkgs.mkShellNoCC {
            packages = [ nodejs pnpm pkgs.git pkgs.curl ];
          };
        }
      );
    };
}
