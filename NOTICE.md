# Attribution and licensing review

## Project provenance

This portfolio project is an individual implementation by Sasiru Bandara of the University of Moratuwa Trainee Full-Stack Developer capstone. The original coursework was completed in 2022; the 2026 portfolio modernization updates the code, engineering workflow and documentation.

The [OpenUOM/Capstone-Project-Tasks](https://github.com/OpenUOM/Capstone-Project-Tasks) repository is the source of the teaching starter and assignment descriptions. The [official course references](docs/README.md#original-course-references-external) link directly to the university's materials instead of redistributing copies of the teaching chapters or assignment instructions. The obsolete Classroom grading configuration and unused course dummy-data seed have also been removed. CRUD tests and sample data use new synthetic fixtures. This project is not an official University of Moratuwa product and does not imply university endorsement.

## License review

The upstream repository's [package manifest](https://github.com/OpenUOM/Capstone-Project-Tasks/blob/main/package.json) declares `ISC` and identifies the original author as `keetmalin.13@cse.mrt.ac.lk`. Both fields are preserved in this project's backend manifest. The [ISC license terms](https://spdx.org/licenses/ISC.html) are available from SPDX. The upstream repository did not contain a verified repository-wide license file; the package metadata is evidence for the starter software, not a clear licensing grant for every file, teaching document, or other asset.

No new repository-wide license grant has been added. The modernized implementation remains attributed to its author and the starter-code provenance is acknowledged. Dependencies retain their own licenses and package metadata. The root and frontend manifests are private to prevent accidental publication to npm. Do not interpret this cleanup as a blanket license clearance; verify terms applicable to any remaining starter-derived code or assets before redistributing them, including in a tagged release.

This cleanup removes the identified copied teaching materials from the current source tree, not earlier Git commits or copies already obtained by others. It does not rewrite repository history. For repository-license conventions, see [GitHub's licensing guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository).

## Screenshots and data

Portfolio screenshots were captured from the actual optimized application using intentionally fictional labels in a temporary SQLite database. The demo and isolated test databases now use explicitly synthetic records from [the shared fixture module](backend/fixtures/demo-records.cjs). Do not use real school data in this application.
