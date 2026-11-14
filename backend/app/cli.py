from pathlib import Path

from app.database.session import SessionLocal
from app.services.bootstrap import init_database
from app.services.importer import import_dataset


def main() -> None:
    import argparse

    parser = argparse.ArgumentParser(description="STUDENT OS maintenance commands")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("init-db")
    import_parser = sub.add_parser("import-csv")
    import_parser.add_argument("dataset_dir", nargs="?", default=str(Path(__file__).resolve().parents[2] / "dataset"))
    args = parser.parse_args()
    db = SessionLocal()
    try:
        if args.command == "init-db":
            print(init_database(db, Path(args.dataset_dir) if hasattr(args, "dataset_dir") else None))
        elif args.command == "import-csv":
            init_database(db, None)
            print(import_dataset(db, Path(args.dataset_dir)))
    finally:
        db.close()


if __name__ == "__main__":
    main()
