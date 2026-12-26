UCSD Pascal II.0 Distribution Disk Set -- Verified Reference Copy  (v1.03)
===========================================================================

  BLK_format/                  "Big Disk" images (5,120,000 bytes each), the
                               format the emulator mounts directly (unit #4,
                               or #5/#9/#10).
  raw_8inch_format/            Original 8" SSSD floppy images (256,256 bytes).
  Files_Extracted_Raw/         Every file on every BLK volume, exact on-disk
                               bytes, one folder per disk.
  Files_Extracted_no_headers/  The same files, with .TEXT files converted to
                               plain Windows text (see below). Non-text files
                               are identical to the Raw copies.
  tools/extract_all.py         Regenerates both Files_Extracted folders,
                               EXTRACTION_REPORT.txt and MANIFEST_SHA256.txt
                               from BLK_format/.
  EXTRACTION_REPORT.txt        Per-disk list of what was extracted and every
                               anomaly found.
  MANIFEST_SHA256.txt          SHA-256 of every disk image and extracted file.
  VERIFICATION_REPORT.txt      How each disk image copy was chosen (v1.00),
                               plus the v1.03 addendum.

---------------------------------------------------------------------------
WHERE THE BLK_format DISKS ARE
---------------------------------------------------------------------------
The .BLK disk images are NOT stored in the git repository (this keeps it
small: a changed disk no longer adds another 5 MB copy to the history).
Each disk is a release download on
    https://github.com/Bio-Printer/UCSD-Pascal-Volumes/releases
tagged vol-NAME, with the file NAME.zip holding NAME.BLK.

  After cloning (or Download ZIP), fetch the disks into BLK_format/:
      tools/getvolumes.sh                (all of them, about 3 MB)
      tools/getvolumes.sh BASIC TOOLS    (just these)
      python tools/getvolumes.py         (the same, on Windows: Python only)
  Each disk is checked against MANIFEST_SHA256.txt. The other repositories
  (UCSD-C, UCSD-Pascal-on-RP2040, ...) find the disks in BLK_format/ as
  before, once they have been fetched.

  When a disk changes:
      1. put the new NAME.BLK in BLK_format/;
      2. tools/extract_all.py BLK_format .  (extracted files, manifest);
      3. commit the extracted files, MANIFEST_SHA256.txt and a README note;
      4. tools/volrelease.sh NAME   (uploads the new disk, replacing the old
         download; needs the GitHub CLI, gh, logged in).
  Never commit a .BLK file (.gitignore keeps them out).

  raw_8inch_format/ (the original 8" images) never changes, so it stays in
  the repository.

---------------------------------------------------------------------------
WHAT CHANGED IN v1.03 (regenerated from v1.00)
---------------------------------------------------------------------------
1. Extraction now uses ONLY the live directory entries.
   The volume header's file count (DNUMFILES) says how many of the 77
   directory slots are files. The v1.00 extractor read every slot, so it
   also "extracted" 13 phantom files from slots left behind by deleted
   files, whose blocks now belong to other files:
       Big_Disk: CPMINC.TEXT, CPMIO.TEXT, FPT.TEXT, INTERP.TEXT, MICRO.LST,
                 TEST.TEXT, and duplicates of SYSTEM.LIST, SYSTEM.MICRO and
                 SYSTEM.WRK.CODE (x2)
       U002A.5_Z80_SYS1: SYSTEM.WRK.CODE (x2)
       U124.1_LSI-11_ASSEM_SOURCE: a 4.7 MB second "11.OPCODES"
   These are gone. (v1.00's README described several of them as historical
   artifacts of the disks, and Big_Disk's INTERP.TEXT as "editor help text";
   both explanations were wrong -- they were this extraction bug.)
   All 212 other live files are byte-identical to v1.00's copies.

2. U132.A BODYPART.A.TEXT repaired.
   The v1.00 image (and the 8" raw image it came from) has this file cut
   off mid-statement: the last line on its last page is
   "BEGIN ERROR(6); SKIP(FSYS " followed by NUL bytes, with no end of line.
   The complete file (510 lines; the first 506 identical to the damaged one)
   was taken from the working U132-A volume and written block-for-block
   into BLK_format/U132.A_PASCAL_COMPILER_SOURCE.BLK. Only 2 blocks of the
   image changed (the file's editor header and the second half of its last
   page); the directory is untouched.
   Proof it is right: the Pascal compiler compiled from this volume's
   sources is identical to the shipped SYSTEM.COMPILER (segments 10-15
   byte-for-byte, apart from 3 alignment-padding bytes whose value is
   whatever was in the compiler's buffer). The 8" raw image is left as it
   was and still contains the truncated file.

3. .TEXT decoding rewritten (Files_Extracted_no_headers).
   Verified UCSD Pascal II.0 .TEXT format (checked against the editor,
   which reads and writes files in exactly this form):
     - bytes 0-1023: editor header (not text);
     - then 1024-byte PAGES. A page holds only whole lines; the rest of the
       page is NUL-filled. (v1.01 described this as 512-byte blocks, which
       was wrong.)
     - each line: optional DLE (0x10) + (32 + number of leading spaces),
       the text, then CR (0x0D).
   The Windows version removes the header, expands the DLE codes to spaces,
   drops the NUL padding and ends lines with CR LF. Every other byte is kept
   exactly -- including TAB characters, which the original sources use --
   and blank lines are kept (the v1.01 decoder silently dropped them, e.g.
   U134.4 SYSTEM.A.TEXT is 425 lines, not 408). The decoder is strict: any
   line not ending before its page end, or any bytes after the padding,
   would be reported in EXTRACTION_REPORT.txt. Across all 121 text files
   the only anomalies are three single damaged bytes inside comments of the
   original U120 sources, kept as found:
       BOOT.TEXT line 137  "next dir ent?y"   ('r' damaged to 0xFF)
       FPT.TEXT  line 256  "ret add?"         ('r' damaged to 0xFF)
       STP.TEXT  line 623  stray 0x11 at the end of a comment -- also
                           present in the SYSTEM.MICRO assembly listing,
                           so the damage predates that listing.

---------------------------------------------------------------------------
STILL-VALID NOTES FROM v1.00
---------------------------------------------------------------------------
Every BLK/raw image was chosen by cross-checking all copies found in the
original working archive; see VERIFICATION_REPORT.txt. Big_Disk.BLK was also
checked register-by-register against a real UCSD Pascal system's execution
trace. U121-2_LSI-11_P-CODE_SOURCE exists only as a .raw image (it uses a
different physical format: 256-byte sectors, 13 per track, no skew). The
Z80-format raw floppy images are in physical sector order; de-skewing them
into logical order has not been solved.

IMPORTANT DATA ISSUE FOUND DURING EXTRACTION:
UCSD_SYS1_Z80.BLK and UCSD_SYS2_Z80.BLK are NOT distinct disk images.
  - UCSD_SYS1_Z80.BLK is byte-for-byte identical to
    U138.3_UTILITY_SOURCE.BLK (internal volume name "U138.3").
  - UCSD_SYS2_Z80.BLK is byte-for-byte identical to U012.1_SYS_2.BLK
    (internal volume name "U012.1").
This was checked against every copy of these two files found across
the entire working archive (5+ locations each) -- all consistently
show the same mislabeling, including in the oldest available copies.
This is a pre-existing issue in the source material itself, not
something introduced during this project's verification or packaging
work. A genuinely different UCSD_SYS2_Z80.BLK variant was found in one
location, but it is also internally labeled "U012.1" -- just a
different modified copy of the same wrong content, not a correct SYS2
disk. No correct, distinct UCSD_SYS1 or UCSD_SYS2 content has been
located anywhere in the archive to date. Their extracted folders
are included for completeness (they contain real files, just the same
ones as U138.3_UTILITY_SOURCE and U012.1_SYS_2 respectively) but
should not be relied on as genuine SYS1/SYS2 system disk content.

Big_Disk.BLK is a working disk from this project, not a distribution
disk. Its live file 'M' (blocks 930-10000, about 4.5 MB) is a deliberate
marker covering the free space; it is extracted as it is.

===================================================================
ADDENDUM (v1.05) -- U132.A replaced with a version that includes FIXUP
===================================================================

U132.A_PASCAL_COMPILER_SOURCE.BLK was replaced with a new copy (20
directory entries, up from 15) that adds the missing piece for
actually using a self-compiled Pascal compiler:

  FIXUP.TEXT / FIXUP.CODE  -- a utility program (source + compiled)
  that patches *SYSTEM.WRK.CODE (the raw output of compiling
  COMPILER.TEXT against itself) into a properly runnable
  *SYSTEM.COMPILER. Per its own header comment: COMPILER.TEXT declares
  placeholder segments for OS segments 0..9 so the real compiler lands
  in segments 10..15, meaning the raw compiled output's segment 1 (where
  the system enters a program) just returns immediately rather than
  calling the compiler. FIXUP rewrites *SYSTEM.COMPILER with the real
  segments 10..15 plus a small stub in segment 1 that calls into the
  compiler proper, backs up the previous *SYSTEM.COMPILER as
  *SYSOLD.COMPILER first, and marks both as CODE files in the volume
  directory (a Pascal REWRITE alone would leave them as DATA files,
  which the system refuses to run as a compiler). It locates the
  system volume by scanning units 4,5,9-12 for the one holding both
  SYSTEM.WRK.CODE and SYSTEM.COMPILER, and only patches the directory
  if the two new entries are exactly the files it just wrote.

  COMP-V160.CODE -- a pre-built compiler binary (version 160),
  presumably useful as a known-good reference/bootstrap.

BODYPART.A.TEXT was re-verified in this new copy: still decodes to the
same 494 lines ending in "END (*SELECTOR*) ;" -- the fix from v1.02
carried over correctly.

Two large duplicate directory entries in this new copy --
FIXUP.TEXT (a second entry, blocks 676-10000) and COMPILER.BACK
(kind 243, blocks 676-10000) -- were checked directly and are just
zero-filled free space, the same pattern as every other such entry
found elsewhere in this project; extracted as-is per the established
approach.

===================================================================
ADDENDUM (v1.06) -- Big_Disk.BLK replaced
===================================================================

BLK_format/Big_Disk.BLK (volume BIGGY) was replaced with the user's
updated image. It carries an updated SYSTEM.MISCINFO that correctly
drives the screen handler for the editor, and its SYSTEM.EDITOR has
been switched to the L2 editor. It is a working system disk (33 live
directory entries), so it also contains build leftovers such as
FIXUP.TEXT/.CODE/.BACK, SYSTEM.COMPILER, SYSOLD.COMPILER and
TCTEMP.TEXT. The old 'M' free-space marker file is gone.

Files_Extracted_Raw/, Files_Extracted_no_headers/, EXTRACTION_REPORT.txt
and MANIFEST_SHA256.txt were regenerated for the whole set with the
extractor in tools/ (only live directory entries are extracted).
No other changes were made in this version.

===================================================================
ADDENDUM (v1.07) -- 12-byte floating point support
===================================================================

Three volumes were replaced with versions carrying 12-byte floating
point support (P-Machine CSP extensions plus UCSD-C DOUBLE type
support):
  Big_Disk.BLK  (volume BIGGY, 50 live entries, up from 36)
  TCEXTRA.BLK   (volume TCEXTRA, 37 live entries, up from 35)
  UCSD-C.BLK    (volume UCSD-C, 62 live entries, up from 61)

Per the standing preference to keep older revisions rather than
silently discard them, the prior copies of all three were kept
alongside, suffixed _pre_12byte_float:
  Big_Disk_pre_12byte_float.BLK
  TCEXTRA_pre_12byte_float.BLK
  UCSD-C_pre_12byte_float.BLK

Files_Extracted_Raw/, Files_Extracted_no_headers/,
EXTRACTION_REPORT.txt and MANIFEST_SHA256.txt were regenerated for the
full set (27 volumes) with tools/extract_all.py. No other changes were
made in this version; the u132/u134/u128 _fixed volumes from v1.06 are
unchanged.

===================================================================
ADDENDUM (v1.08) -- sourced from the UCSD-C GitHub repository
===================================================================

Big_Disk.BLK, UCSD-C.BLK and TCEXTRA.BLK were replaced with the
canonical builds from https://github.com/Bio-Printer/UCSD-C (branch
main, pulled 2026-09-29), built directly from that repo's own
tools/mkbiggy.py and tools/mkvolume.py rather than taken as loose
files. This repo is UCSD-C's home: the compiler, its C library and
headers, the P-System-side test/demo programs, the emulator project
(UCSD-Pascal---P-Machine_work, now at v1.88, with the 12-byte float
CSPs integrated), and a Linux validation harness (setup.sh,
runtests.py, crosscheck.py, selfcompile.py, voltest.py, tcverify.py,
f12test.py, etc.).

  Big_Disk.BLK   volume BIGGY,   46 files (UCSDC.CODE, TCLIB.OBJ,
                 TCMSGS.TEXT and headers added to the boot volume)
  UCSD-C.BLK     volume UCSD-C,  47 files
  TCEXTRA.BLK    volume TCEXTRA, 37 files

Prior revisions were kept rather than discarded, suffixed
_pre_UCSD-C_repo (these were the loose "12-byte float" volumes added
in v1.07):
  Big_Disk_pre_UCSD-C_repo.BLK
  UCSD-C_pre_UCSD-C_repo.BLK
  TCEXTRA_pre_UCSD-C_repo.BLK

Validation run against this repo's own suite before packaging (see
VALIDATION_LOG.txt):
  tools/setup.sh          -- clean build of the emulator's Linux runner
  tools/runtests.py       -- 16/16 tests passed (host-built compiler)
  tools/crosscheck.py     -- 16/16 identical (P-System-built vs host)
  tools/selfcompile.py    -- UCSDC2.CODE byte-identical to host build
  tools/mkvolume.py + voltest.py -- volume test PASSED (native mode)
  tools/mkverify.py + tcverify.py native -- PASSED, 657 steps
  tools/tcverify.py z80   -- see VALIDATION_LOG.txt for the result
  tools/f12test.py        -- 51/51 float-CSP checks passed

Files_Extracted_Raw/, Files_Extracted_no_headers/,
EXTRACTION_REPORT.txt and MANIFEST_SHA256.txt were regenerated for the
full set (30 volumes). The u132/u134/u128 _fixed volumes from v1.06
are unchanged.

===================================================================
ADDENDUM (v1.09) -- 8-byte double format (breaking change from 12-byte)
===================================================================

Big_Disk.BLK, UCSD-C.BLK and TCEXTRA.BLK were replaced again, this
time with a real format change upstream, not just a rebuild: doubles
moved from 12 bytes (6 words, 4 reserved/unused) to a true 8-byte (4
word) IEEE-754 binary64 representation. Per the repo's own docs
(docs/DOUBLES.md, replacing docs/FLOAT12.md): "Until UCSD-C [0.4] a
double was 12 bytes... They were never used and were removed;
programs compiled for the 12-byte engine must be recompiled, and the
12-byte and 8-byte engines and compilers do not mix. `triple` went
with them." NativeFloat12.inc was replaced by NativeDouble.inc in the
emulator project.

  Big_Disk.BLK   volume BIGGY,   46 files
  UCSD-C.BLK     volume UCSD-C,  47 files
  TCEXTRA.BLK    volume TCEXTRA, 37 files

Prior (12-byte-double) revisions were kept, suffixed _pre_8byte_double
(Big_Disk, UCSD-C, TCEXTRA); they have since been removed (see the last
section).

Full validation re-run against this pull (see VALIDATION_LOG.txt):
runtests.py 16/16, crosscheck.py 16/16 identical, selfcompile.py
byte-identical, voltest.py PASSED, tcverify.py native PASSED (658
steps), f12test.py 51/51. tcverify.py z80 was run in the background;
see VALIDATION_LOG.txt for its result.

Files_Extracted_Raw/, Files_Extracted_no_headers/,
EXTRACTION_REPORT.txt and MANIFEST_SHA256.txt regenerated for the full
set (33 volumes).

---------------------------------------------------------------------------
BIG_DISK: FILER AND EDITOR FOR C SOURCE FILES (.C / .H)
---------------------------------------------------------------------------
BLK_format/Big_Disk.BLK now runs a Filer and an Editor that accept a C
source or header (NAME.C, NAME.H) as the workfile under its exact name:
    SYSTEM.FILER   built from U134.4_OS_SOURCE_v1.06 (FILER.D.TEXT; see the
                   section below -- not from U134_4_OS_fixed): G(et,
                   S(ave and the size check take NAME.C / NAME.H as they are
                   instead of looking for NAME.C.TEXT / NAME.C.CODE
    SYSTEM.EDITOR  the editor that opens and updates such a workfile
The previous programs are kept on the disk: SYSORIG.FILER (the original
II.0 Filer, whose G(et of any .C file answers "No file loaded") and
SYSL2.EDITOR (which answers "ERROR: Workfile lost" for a .C workfile).
Both new programs are the ones on the UCSD-C repository's boot disk
(UCSD-C: volumes/Big_Disk---8_byte_floats.BLK). SYSTEM.COMPILER is
unchanged. Checked: G(et of #10:PI.C and #10:TEST.C, E(dit, U(pdate,
S(ave back to PI.C, G(et of a NAME.TEXT workfile, UCSD-C compile and run.

The older copies named above (*_pre_12byte_float, *_pre_UCSD-C_repo)
are no longer in BLK_format/, and their leftover folders in
Files_Extracted_Raw/ and Files_Extracted_no_headers/, with their
MANIFEST_SHA256.txt lines and EXTRACTION_REPORT.txt sections, were
removed too: the extracted files again match BLK_format/ one to one
(Empty_Big_Disk has no files). The git history still holds them all.

---------------------------------------------------------------------------
SOURCES OF BIGGY'S FILER AND EDITOR: *_SOURCE_v1.06
---------------------------------------------------------------------------
BLK_format/U134.4_OS_SOURCE_v1.06.BLK and U128_L2_YALOE_SOURCE_v1.06.BLK
(each with a VERSION.TEXT) are the source volumes of the programs on
Big_Disk.BLK (BIGGY) revision 1.06:
    U134.4_OS_SOURCE_v1.06     the distribution OS and Filer source; only
                               FILER.D.TEXT changed (C workfiles, exact
                               names). Compile II.0.FILER: SYSTEM.FILER.
    U128_L2_YALOE_SOURCE_v1.06 the L2 editor source; only L2.TEXT changed
                               (.C/.H and exact names, MAXSW=131).
                               Compile L2: SYSTEM.EDITOR.
Checked by compiling them on BIGGY (II.0 compiler, emulator 1.94): the
code files equal SYSTEM.FILER and SYSTEM.EDITOR on BIGGY in every byte
of code; the only differences are alignment padding and the unused tails
of blocks (whatever the compiler's buffer held). The older U134_4_OS_fixed
and U128_L2_YALOE_fixed volumes hold earlier versions of the same changes
and do not reproduce BIGGY's programs exactly.

BIGGY's SYSTEM.PASCAL is the distribution binary (U002A.5_Z80_SYS1) with
the VT-52 FGOTOXY of MYGOTOXY.TEXT bound in (procedure 29 is the only
difference). The OS source in these volumes is a slightly different
revision from that binary: compiled, it differs in PRINTLOCS (checks
MISCINFO.IS_FLIPT) and in the length of the system file name strings in
INITIALIZE and GETCMD, besides FGOTOXY and padding.

---------------------------------------------------------------------------
BIGGY REVISION 1.07: UNITS 13 AND 14; THE OS BUILT FROM ITS SOURCE
---------------------------------------------------------------------------
BLK_format/Big_Disk.BLK (BIGGY) revision 1.07 (see its VERSION.TEXT):
    SYSTEM.PASCAL  compiled from U134.4_OS_SOURCE_v1.07, then MYGOTOXY's
                   FGOTOXY bound in with X(ecute BINDER
    SYSTEM.FILER   compiled from U134.4_OS_SOURCE_v1.07 (II.0.FILER)
    MYGOTOXY.CODE  compiled from MYGOTOXY.TEXT (132 x 45; the code file
                   on the disk was an older 80 x 24 version, while the OS
                   had the 132 x 45 one bound in)
    SYSOLD.PASCAL, SYSOLD.FILER  revision 1.06's OS and Filer
SYSTEM.EDITOR is unchanged (it does not use the OS unit table).

U134.4_OS_SOURCE_v1.07.BLK is v1.06 with:
  - GLOBALS.TEXT MAX_SEG = 15 (was 31) and SYSTEM.A.TEXT PRINTLOCS
    without the MISCINFO.IS_FLIPT test. These make the source match the
    OS in use: compiled with MAXUNIT = 12 it equals the distribution
    SYSTEM.PASCAL (U002A.5_Z80_SYS1) in every procedure except FGOTOXY --
    that binary was itself made by binding a simple FGOTOXY over this
    compile, whose own FGOTOXY is still in it, unreferenced, byte for
    byte -- and BIGGY 1.06's SYSTEM.PASCAL is that plus MYGOTOXY bound in.
    With MAX_SEG = 31 SYSCOM's segment table has 32 entries, but
    SYSTEM.MICRO's has 16: an OS built that way writes over the Z80
    interpreter's code and halts in Z80 mode (the source as distributed
    belongs to a later, 32-segment system).
  - GLOBALS.TEXT MAXUNIT = 14 and SYSSEGS.A.TEXT disk units [4,5,9..14],
    for units 13 and 14 (emulator 1.95). Against 1.06, the new OS and
    Filer differ only by that: 24 more bytes of globals (two more unit
    table entries; FILENAME moves from 204 to 216), loop limits 12 -> 14
    and the disk-unit set, besides alignment padding.
Built and checked with the emulator (Z80 mode for the compiles and
BINDER): units 11-14 on line in the Filer, G(et of a .C file, programs
compiled to and run from units 12 and 13, and the emulator's and UCSD-C's
full test suites (see their repositories).

BIGGY REVISION 1.08: THE COMPILER BUILT FROM U132_A_PASCAL_COMPILER_fixed
---------------------------------------------------------------------------
Up to 1.07 BIGGY's SYSTEM.COMPILER was the distribution compiler. With the
PC's clock (emulator option "PC date and time") a compile can finish in
under a second, and its ROUND((3600/LOWTIME)*SCREENDOTS) lines/min then
exceeds 32767: "Floating point error, S# 10, P# 1, I# 268" after the line
count, before the code file is finished (seen compiling II.0.FILER in
P-Code mode with Harvard on). BLOCK.TEXT in U132_A_PASCAL_COMPILER_fixed
prints tenths of a second and a rate that cannot overflow.

    SYSTEM.COMPILER  COMPILER.TEXT of U132_A_PASCAL_COMPILER_fixed compiled
                     to *SYSTEM.WRK.CODE (Z80 mode), then X(ecute FIXUP
                     from the same volume
    SYSOLD.COMPILER  revision 1.07's (distribution) compiler
Nothing else on BIGGY changed.

The source on that volume is what was compiled, unchanged. Its COMPINIT.TEXT
prints the banner 'PASCAL Compiler [II.0.A.1]   EDN Built! ' and '<edn0>';
SYSFIX.COMPILER on the volume is the same compiler built before those two
strings were changed: against the new SYSTEM.COMPILER it differs only in
them, and in alignment padding (bytes after a procedure's return).
Checked with the emulator: the old compiler fails as above and the new one
compiles II.0.FILER ("2479 lines, 0.1 secs, 1784880 lines/min") to code
that equals SYSTEM.FILER but for one padding byte; builds in P-Code and
Z80 mode differ only in padding; the emulator's and UCSD-C's full test
suites pass.


WHICH COMPILER SOURCE VOLUME IS THE LATEST: U132.A_PASCAL_COMPILER_SOURCE_v1.08
---------------------------------------------------------------------------
Like the OS (U134.4_OS_SOURCE_v1.07), the compiler source that BIGGY's
SYSTEM.COMPILER is built from now has a volume named for the BIGGY revision
that uses it:

    U132.A_PASCAL_COMPILER_SOURCE_v1.08  the latest: the source of BIGGY
                    1.08's SYSTEM.COMPILER. It is U132_A_PASCAL_COMPILER_fixed
                    (since removed) plus a VERSION.TEXT; every other file is
                    identical.
    U132.A_PASCAL_COMPILER_SOURCE  the distribution source (lines/min can
                    overflow, see above), kept as the original.

Against the distribution source the latest volume changes only BLOCK.TEXT
(compile summary); FIXUP.TEXT differs only in two trailing blank lines.
It also holds SYSFIX.COMPILER (an earlier build, see above), BLOCK.BACK (the
same text as BLOCK.TEXT), BLOCK-BAD.TEXT (the distribution BLOCK.TEXT, with
one extra blank line) and COMP-V160.CODE (as on the distribution volume).

REMOVED VOLUMES
---------------------------------------------------------------------------
Removed from BLK_format/, with their extracted files and their lines in
MANIFEST_SHA256.txt and EXTRACTION_REPORT.txt:

    U132_A_PASCAL_COMPILER_fixed.BLK  every file is on
                    U132.A_PASCAL_COMPILER_SOURCE_v1.08, unchanged. Where this
                    README (and BIGGY's VERSION.TEXT) says BIGGY 1.08's
                    compiler was built from it, that is the same source.
    Big_Disk_pre_8byte_double.BLK, UCSD-C_pre_8byte_double.BLK,
    TCEXTRA_pre_8byte_double.BLK  the 12-byte floating point revisions,
                    superseded by the 8-byte ones.

They remain in the git history (the commit before their removal).

LINE ENDINGS OF Files_Extracted_no_headers; MANIFEST_SHA256.txt CHECKS CLEAN
---------------------------------------------------------------------------
The no_headers text files end their lines with CR LF, as tools/extract_all.py
writes them and as MANIFEST_SHA256.txt hashes them. Git had been storing 274
of them with LF line ends, so on a Linux checkout or a GitHub zip download
"sha256sum -c MANIFEST_SHA256.txt" failed for those files although the
content was right. They are now stored exactly as extracted (line ends were
the only difference), and .gitattributes marks the folder -text so git never
converts them. sha256sum -c MANIFEST_SHA256.txt now passes for all 845 files.

BIGGY REVISION 1.09: PSYS.H (SYSCOM FOR UCSD-C PROGRAMS)
---------------------------------------------------------------------------
Big_Disk.BLK (BIGGY), UCSD-C.BLK and TCEXTRA.BLK, from the UCSD-C repository:

    PSYS.H        (BIGGY and UCSD-C) UCSD-C header for the OS's SYSCOM
                  record: SYSCOM->memtop, SYSCOM->crtinfo.width,
                  SYSCOM->segtable[n] ... SYSCOM is the OS's first global
                  variable, read with one LOD 2,1, so it is found in every
                  engine layout (0x02E4, or 0x0164 in P-Code mode with
                  reclaimed memory).
    SYSCOM.C, SYSCOM.CODE  (TCEXTRA) its test; DEMOS.TEXT and FILES.TEXT
                  list it (UCSD-C's FILES.TEXT lists PSYS.H).
    VERSION.TEXT  (BIGGY) revision 1.09; its SYSTEM.COMPILER line now
                  names U132.A_PASCAL_COMPILER_SOURCE_v1.08.
Nothing else changed.

BIGGY REVISION 1.10: PEXEC (A PROGRAM RUNS ANOTHER, THEN ITSELF AGAIN)
---------------------------------------------------------------------------
U134.4_OS_SOURCE_v1.10.BLK (first published as U134.4_OS_SOURCE_v1.08;
renamed for the BIGGY revision it is the source of, like the others) is
v1.07 with three insertions in SYSSEGS.B.TEXT
(every other line, and every other file but VERSION.TEXT, is unchanged):
GETCMD's constants PXRUN, PXCHILD, PXBACK; the function LOADSEGS (what
ASSOCIATE does after FOPEN: point SYSCOM^.SEGTABLE 1 and 7..15 at the
linked code file whose block 0 is a given block of a given unit); and, at
the start of GETCMD, a hook driven by SYSCOM^.EXPANSION[0..5] (words no
part of the system used):

    [0]  PXRUN     a program asked to run the code file at [1],[2] (unit,
                   first block) and then the one at [3],[4] (itself):
                   LOADSEGS([1],[2]); GETCMD returns SYSPROG, as X(ecute
         PXCHILD   that program has ended (or stopped with an execution
                   error: [5] := -2): LOADSEGS([3],[4]), state PXBACK,
                   SYSPROG -- the first program starts again
         PXBACK    cleared by the next GETCMD
    [5]  exit status (-1: could not be started)

UCSD-C's pexec() (PSYS.H) sets these words and exits. Nothing of the
calling program stays in memory while the other one runs, and the
resident operating system is unchanged: SYSTEM.PASCAL is still 16896
bytes, segment 0 still 7840 bytes; only GETCMD's segment (loaded only
while GETCMD runs) grew from 2688 to 3068 bytes. A program started this
way has exactly the free memory it has when started with X(ecute (checked
in P-Code, Harvard and Z80 mode with UCSD-C's tools/pexectest.py).
Built as 1.07: compile SYSTEM, BINDER with MYGOTOXY.CODE.

Big_Disk.BLK (BIGGY) revision 1.10:
    SYSTEM.PASCAL  the OS of U134.4_OS_SOURCE_v1.10
    SYSOLD.PASCAL  the OS of revision 1.09 (1.07 source); SYSOLD.FILER is
                   still revision 1.06's Filer
    UCSDC.CODE, TCLIB.OBJ, PSYS.H  UCSD-C with pexec() (exit() records the
                   status for pexec_status())
UCSD-C.BLK: UCSDC.CODE, TCLIB.OBJ, PSYS.H, PEXEC.C (library module),
STDLIB.C, LIBS.TEXT, README.TEXT, FILES.TEXT. TCEXTRA.BLK: SHELL.C/.CODE
(a mini-shell built on pexec), MEMFREE.C/.CODE (a program's free memory),
every program relinked with the new library, DEMOS.TEXT, README.TEXT,
FILES.TEXT.

BIGGY REVISION 1.11: $ STARTS THE SHELL; FGOTOXY BUILT IN (NO BINDER)
---------------------------------------------------------------------------
U134.4_OS_SOURCE_v1.11.BLK is v1.10 with these changes (every other line,
and every other file but VERSION.TEXT, is unchanged):

  SYSSEGS.B.TEXT  $ at the Command: prompt runs *SYSTEM.SHELL (ASSOCIATE,
                  as X(ecute); "No file *SYSTEM.SHELL" when it is not
                  there); the ? prompt lists it: "U(ser restart,
                  I(nitialize, H(alt, $(hell". The main prompt line is
                  unchanged (PL is a STRING[80] and that line is 76).
                  $ is not in the FILENAME table of system programs:
                  that would move the OS globals the Filer and the
                  compilers are compiled against.
  SYSTEM.A.TEXT   FGOTOXY is MYGOTOXY.TEXT's (132 x 45: CHR(1), X+32,
                  Y+32, X clamped to 0..131, Y to 0..44) instead of the
                  Datamedia one, so SYSTEM.PASCAL is simply the compiled
                  SYSTEM: BINDER is no longer needed.

The resident operating system is smaller: segment 0 is 7756 bytes (7840
with MYGOTOXY bound in), so programs have 42 words more; GETCMD's segment
is 3176 bytes. Build: compile SYSTEM; the code file is SYSTEM.PASCAL.

Big_Disk.BLK (BIGGY) revision 1.11:
    SYSTEM.PASCAL  the OS of U134.4_OS_SOURCE_v1.11
    SYSOLD.PASCAL  the OS of revision 1.10 (U134.4_OS_SOURCE_v1.10)
    SYSTEM.SHELL   the UCSD-C shell (UCSD-C examples/shell.c), run by $
    PSYS.H         says "BIGGY 1.10 or later" for pexec
    VERSION.TEXT   revision 1.11
MYGOTOXY.CODE stays (the OS has the same FGOTOXY built in). UCSD-C.BLK:
PSYS.H and PEXEC.C (comments only). Checked with UCSD-C's suites,
pexectest.py included ($ starts the shell; a program started from the
shell still has exactly the free memory it has from X(ecute).

BIGGY REVISION 1.12: COMMAND LINES FOR PEXEC (main(argc, argv))
---------------------------------------------------------------------------
No operating system change (SYSTEM.PASCAL is still U134.4_OS_SOURCE_v1.11's).
UCSD-C's pexec("NAME ARG1 ARG2 ...") passes the words to NAME's
main(int argc, char **argv) (argv[0] = NAME): the command line is kept in
the OS's prompt-line string PL (OS global word 70, a STRING[80]: 80
characters at most), which nothing writes between two programs, with
SYSCOM^.EXPANSION[6] = 25604 and [7] a checksum of it. The child takes it
only while it is the program pexec started (EXPANSION[0] = PXCHILD) and the
checksum matches; started any other way, argc is 1 and argv[0] is "".

Big_Disk.BLK (BIGGY) revision 1.12: UCSDC.CODE and TCLIB.OBJ (the linker
calls the library's __callmain when main has parameters), PSYS.H,
SYSTEM.SHELL (passes arguments; says when a line is longer than 80),
VERSION.TEXT. UCSD-C.BLK: the same, plus PEXEC.C (__callmain is in the
pexec module) and LINK.C.

THREE UCSD-C VOLUMES: a UCSD directory holds 77 files, and rebuilding the
programs on a volume (@DEMOS) leaves a NAME.OBJ for each, so the demos and
the tests are now on volumes of their own:

    UCSD-C.BLK   the compiler, the library, the headers and all their
                 sources (unchanged)
    TCEXTRA.BLK  the demos: BOXES CALC DEMO GUESS HANOI PI QUEENS SIEVE,
                 SHELL, MEMFREE, ARGS (new: does what its arguments say --
                 from SHELL, ARGS ADD 2 3, ARGS MUL 6 7, ARGS REPEAT 3
                 HELLO, ARGS ECHO A B C; no arguments: usage) and CMPCODE;
                 DEMOS.TEXT (@DEMOS) rebuilds them
    TCTESTS.BLK  (new) the test programs: CONTROL DOUBLES FCOMPARE FILEIO
                 FLOATS FUNCPTR FUNCSEG LONGS STRCONST STRINGS STRUCTS
                 SYSCOM; TESTS.TEXT (@TESTS) rebuilds them

After @DEMOS, TCEXTRA has 41 of its 77 directory entries in use, TCTESTS
likewise after @TESTS. (UCSD-C uses all 77 after @LIBS followed by @BUILD.)

FOUR UCSD-C VOLUMES: UCSD-C SPLIT INTO UCSD-C (USE) AND TCSRC (SOURCES)
---------------------------------------------------------------------------
UCSD-C.BLK keeps everything needed to use UCSD-C -- UCSDC.CODE, TCLIB.OBJ,
TCMSGS.TEXT, the headers (*.H), README.TEXT, FILES.TEXT -- and keeps its
name: the compiler looks for TCLIB.OBJ, TCMSGS.TEXT and headers on
UCSD-C: when they are not on the prefix or boot volume. The new TCSRC.BLK
holds the compiler's and the library's sources and the batch files that
rebuild them: with the prefix on TCSRC: (and UCSD-C: mounted), X(ecute
UCSD-C:UCSDC and answer @BUILD (TCSRC:UCSDC2.CODE) or @LIBS
(TCSRC:TCLIB2.OBJ); TCEXTRA:CMPCODE checks them against UCSD-C:'s.

    UCSD-C.BLK   20 files (after @DEMOS / @TESTS elsewhere: still 20)
    TCSRC.BLK    31 files; 59 after @LIBS and @BUILD
    TCEXTRA.BLK  27 files; 41 after @DEMOS
    TCTESTS.BLK  27 files; 41 after @TESTS
(a UCSD directory holds 77). Nothing in the files themselves changed.

BIGGY REVISION 1.13: THE SHELL LOOKS FOR A PROGRAM ON EVERY DISK
---------------------------------------------------------------------------
SYSTEM.SHELL (and SHELL.C/.CODE on TCEXTRA): a program name without a
volume (ARGS rather than TCEXTRA:ARGS or #10:ARGS) is looked for on every
disk unit on line (4, 5, 9..14: the directory of each is read). Found
once, it runs from there; found on several disks, the shell lists them
(VOLUME:NAME and its unit) and asks which one to run (RETURN: none); not
found: "no such program". A name with a volume runs as before.
VERSION.TEXT revision 1.13. Nothing else changed.

BIGGY REVISION 1.14: NO UCSDC.CODE ON BIGGY; ONE-KEY CHOICE IN THE SHELL
---------------------------------------------------------------------------
UCSDC.CODE is no longer on BIGGY: the compiler is UCSD-C:UCSDC (X(ecute
UCSD-C:UCSDC). TCLIB.OBJ, TCMSGS.TEXT and the headers stay: the compiler
looks for them on the prefix volume, then the boot volume, then UCSD-C:.
SYSTEM.SHELL (and TCEXTRA's SHELL): when a program is on several disks
(up to 8, one per disk unit), the shell lists them and one key chooses --
1..n runs that one at once, no RETURN; any other key runs nothing.
VERSION.TEXT revision 1.14.

BIGGY REVISION 1.15: UCSD-C ONLY ON UCSD-C:; THE COMPILER IS CC.CODE
---------------------------------------------------------------------------
One copy of each file: TCLIB.OBJ, TCMSGS.TEXT and the headers (*.H) left
BIGGY (UCSDC.CODE already left in 1.14). UCSD-C is on UCSD-C: only; the
compiler finds them there (it looks on the prefix volume, the boot volume,
then UCSD-C:). BIGGY keeps SYSTEM.SHELL, which $ runs.

The compiler's code file is now CC.CODE (was UCSDC.CODE): X(ecute
UCSD-C:CC. @BUILD on TCSRC: links CC2.CODE (was UCSDC2.CODE); compare it
with UCSD-C:CC.CODE using TCEXTRA:CMPCODE. UCSD-C.BLK, TCSRC.BLK (BUILD.TEXT,
LIBS.TEXT, README.TEXT, MAIN.C comments), TCEXTRA.BLK and TCTESTS.BLK
(README.TEXT, DEMOS.TEXT, TESTS.TEXT, CMPCODE.C comment) say CC.
VERSION.TEXT revision 1.15.

CC TAKES ITS COMMANDS AS ARGUMENTS (UCSD-C, TCSRC)
---------------------------------------------------------------------------
The compiler (UCSD-C:CC.CODE) runs the commands given as arguments, from
the shell ($ at the Command: prompt), without a prompt: with the prefix on
TCSRC:, CC @BUILD @LIBS rebuilds the compiler (CC2.CODE) and the library
(TCLIB2.OBJ); CC /Z HANOI SIEVE compiles two programs. Options (/Z, /C,
/L, /J) and the word after them make one command; the first that fails
stops CC with exit status 1. X(ecute UCSD-C:CC still prompts. UCSD-C.BLK
(CC.CODE, README.TEXT) and TCSRC.BLK (MAIN.C, README.TEXT) updated; BIGGY
unchanged.

CC: A NEW LINE AFTER LINKING (UCSD-C, TCSRC)
---------------------------------------------------------------------------
After linking, CC now ends the line ("(15677 words free)"), so the next
command of CC @BUILD @LIBS ("> @LIBS") and "Done." start a line of their
own. UCSD-C.BLK (CC.CODE) and TCSRC.BLK (MAIN.C) updated; BIGGY unchanged.

GEN.C SPLIT IN TWO: @BUILD WORKS IN Z80 MODE AGAIN (UCSD-C, TCSRC)
---------------------------------------------------------------------------
In Z80 mode (and P-Code mode without reclaimed memory) CC ran out of stack
compiling GEN.C, the largest module (*STK OFLOW*, exit status -2 in the
shell).  GEN.C is now two modules: GEN.C (the emitter, procedures, the
object file) and GENX.C (code for expressions, calls, switch), with their
shared declarations in GEN.H; both are in segment GEN.  CC @BUILD @LIBS
now runs in Z80 mode.  TCSRC.BLK (GEN.C, GENX.C, GEN.H, BUILD.TEXT,
README.TEXT) and UCSD-C.BLK (CC.CODE) updated; BIGGY unchanged.

MEMMARK; MEMFILL/MEMGAP IN PSYS.H (UCSD-C, TCSRC, TCEXTRA)
---------------------------------------------------------------------------
PSYS.H: memfill() fills the free memory with a pattern; memgap() in a
program run later returns the longest run of it still intact, an estimate
of the least free memory of the programs in between.  TCEXTRA:MEMMARK
(MEMMARK FILL, the program, MEMMARK SCAN) does that.  The exact figure:
the emulator 1.97, Options > Track Least Free Memory.  UCSD-C.BLK
(TCLIB.OBJ, PSYS.H), TCSRC.BLK (MEMSCAN.C, LIBS.TEXT) and TCEXTRA.BLK
(MEMMARK.C, MEMMARK.CODE, README.TEXT) updated; BIGGY unchanged.

COMPILE.C SPLIT FROM STMT.C; @FILE USES LESS STACK (UCSD-C, TCSRC)
---------------------------------------------------------------------------
The parser's pass (compile, helpers, pragma) moved from STMT.C to the new
COMPILE.C: STMT.C needed one more 1 KB block of declarations than the
others.  CC's @FILE batches read into the command buffer instead of a
buffer of their own.  Least free memory in Z80 mode: compiling STMT.C 324
-> 397 words; CC @BUILD @LIBS from the shell 186 -> 352.  TCSRC.BLK
(STMT.C, COMPILE.C, MAIN.C, BUILD.TEXT, README.TEXT) and UCSD-C.BLK
(CC.CODE) updated; BIGGY unchanged.

CC USES LESS MEMORY: PCHUNK 256, FILES BETWEEN PASSES (UCSD-C, TCSRC)
---------------------------------------------------------------------------
CC's permanent pool takes 256-byte blocks (was 1 KB); files CC opens
between passes (does NAME.C exist, the @FILE batch) no longer leave their
buffer under the next pass; the prompt takes 149 characters; include
names are held in 30 bytes.  Least free memory in Z80 mode compiling
every module from X(ecute: 397 -> 1069 words; CC @BUILD @LIBS from the
shell 352 -> 1024.  UCSD-C.BLK (CC.CODE) and TCSRC.BLK (UTIL.C, MAIN.C,
PP.C, COMPILE.C) updated; BIGGY unchanged.

SMALLER CODE GENERATOR BUFFERS (UCSD-C, TCSRC)
---------------------------------------------------------------------------
CC's code generator allocated about 9,000 words of buffers for the largest
possible procedure and a 1024-case switch; they are now sized for 1.5
times the largest procedure of the compiler, library, demos and tests, and
the case table for each switch.  Its permanent pool takes 512-byte blocks.
Least free memory in Z80 mode compiling every module from X(ecute: 1069 ->
1497 words; CC @BUILD @LIBS from the shell 1024 -> 1452.  UCSD-C.BLK
(CC.CODE) and TCSRC.BLK (TC.H, GEN.C, IR.C, UTIL.C) updated.

CC'S "WORDS FREE" IS EACH PASS'S LEAST (UCSD-C, TCSRC)
---------------------------------------------------------------------------
After each pass CC printed the free memory at its end.  With the emulator
1.99 it prints the least free memory during the pass, which the emulator
keeps in SYSCOM^.EXPANSION[8] (PSYS.H: memleast_start, memleast,
memleast_stop); the least of the figures is what Options > Track Least
Free Memory shows.  On another machine CC prints the free memory at the
pass's end as before.  UCSD-C.BLK (CC.CODE, PSYS.H) and TCSRC.BLK (MAIN.C)
updated; BIGGY unchanged.

RUNTIME HELPERS DECLARED WHEN NEEDED (UCSD-C, TCSRC)
---------------------------------------------------------------------------
CC declared all 35 runtime helpers (__divi, __lmul ...) in every module;
it now declares each when first needed.  Least free memory in Z80 mode:
every @BUILD/@LIBS command from X(ecute 1472 -> 1748 words; CC @BUILD
@LIBS from the shell 1427 -> 1641.  UCSD-C.BLK (CC.CODE) and TCSRC.BLK
(EXPR.C, COMPILE.C, PARSE.H) updated; BIGGY unchanged.

LINKER GIVES BACK ITS REFERENCE LISTS (UCSD-C, TCSRC)
---------------------------------------------------------------------------
CC's linker frees the lists of what each procedure uses once it knows what
to link, before it writes the code.  Least free memory in Z80 mode linking
CC2.CODE: 1703 -> 2229 words.  UCSD-C.BLK (CC.CODE) and TCSRC.BLK (LINK.C,
UTIL.C, TC.H) updated; BIGGY unchanged.

LESS RESIDENT WHILE COMPILING (UCSD-C, TCSRC)
---------------------------------------------------------------------------
CC finishes each module's Compiling pass outside the PARSE segment, the
preprocessor converts real constants (the Compiling pass no longer loads
REALLIT deep in an expression), and the linker's tables grow in blocks.
Least free memory in Z80 mode, every @BUILD/@LIBS command from X(ecute:
1777 -> 1953 words; CC @BUILD @LIBS from the shell 1637 -> 1813.
UCSD-C.BLK (CC.CODE) and TCSRC.BLK (COMPILE.C, IR.C, LEX.C, PP.C, MAIN.C,
LINK.C, TC.H, PARSE.H) updated; BIGGY unchanged.

SMALLER SYMBOL AND TYPE RECORDS (UCSD-C, TCSRC)
---------------------------------------------------------------------------
CC's symbol records are 14 bytes (were 18), its type records 12 (were 22).
Every Compiling pass has about 667 words more; the least free memory of
every @BUILD/@LIBS command in Z80 mode is now the link of CC2.CODE (1954
words from X(ecute, 1909 from the shell).  UCSD-C.BLK (CC.CODE) and
TCSRC.BLK (TC.H, PARSE.H, PSYM.C, DECL.C, EXPR.C, STMT.C, COMPILE.C, IR.C,
GENX.C) updated; BIGGY unchanged.

SMALLER LINKER RECORDS (UCSD-C, TCSRC)
---------------------------------------------------------------------------
CC's linker keeps 12-byte procedure records (were 16) and static names
without their MODULE' prefix; the permanent pool takes 448-byte blocks.
Least free memory in Z80 mode: linking CC2.CODE 1954 -> 2813 words; every
@BUILD/@LIBS command from X(ecute 1954 -> 2713; CC @BUILD @LIBS from the
shell 1909 -> 2573.  UCSD-C.BLK (CC.CODE) and TCSRC.BLK (LINK.C, UTIL.C)
updated; BIGGY unchanged.

SETJMP AND LONGJMP (UCSD-C, TCSRC, TCTESTS)
---------------------------------------------------------------------------
The library has setjmp() and longjmp() with a SETJMP.H header: longjmp
returns from the setjmp call again, out of any calls and segments (their
segments are given back as their returns would have).  UCSD-C.BLK
(TCLIB.OBJ, SETJMP.H), TCSRC.BLK (SETJMP.C) and TCTESTS.BLK (SETJMP.C,
SETJMP.CODE) updated; BIGGY unchanged.

COMPILER AND LIBRARY FIXES FOUND PORTING VI (UCSD-C, TCSRC, TCTESTS)
---------------------------------------------------------------------------
The preprocessor no longer expands a macro again inside its own expansion
(#define rows (G.rows) with f(rows) gave G.(G.rows)), and carries out
#if/#else/#endif lines inside a call spread over several lines.  A static
array inside a function, sized by its initializer, is no longer
initialized over the first global variables.  Writing a text file, a full
page moves the unfinished line to the next page without needing memory
(lines under 512 characters); fputc reports an error instead of dropping
part of a line.  An if / else if chain is parsed in a loop (no stack per
link).  New tests: MACROS, STATICS, TEXTPAGE, ELSEIF on TCTESTS.
UCSD-C.BLK (CC.CODE, TCLIB.OBJ), TCSRC.BLK (PP.C, STMT.C, STDIO.C) and
TCTESTS.BLK updated; BIGGY unchanged.

TOOLS AND TOOLSRC (NEW VOLUMES)
---------------------------------------------------------------------------
    TOOLS.BLK    tools written in UCSD-C, ready to run: VI.CODE, the
                 screen editor vi (the BusyBox "tiny vi"): from the shell,
                 VI NAME.C; from X(ecute TOOLS:VI it asks for the file
    TOOLSRC.BLK  their sources: VI.H and the modules VIMAIN.C, VISCREEN.C,
                 VITEXT.C, VICOLON.C, VICMD.C, VIPAGE.C (with VIPAGE.H, the
                 window), VIUCSD.C (the P-System side), and TOOLS.TEXT: with the prefix on
                 TOOLSRC:, X(ecute UCSD-C:CC and answer @TOOLS
For now VI.C compiles on the P-System only in P-Code mode with Options >
Reclaim Z80 Interpreter and BIOS Memory and Options > Harvard Mode (it
then gives exactly TOOLS:VI.CODE); in one piece it needs more memory than
the compiler has in the normal layout and in Z80 mode.

VI: A WINDOW INTO BIG FILES; LINKER FIX (TOOLS, TOOLSRC, UCSD-C, TCSRC)
---------------------------------------------------------------------------
As the L2 editor does it, VI now keeps only a window of the file in
memory; the rest goes into VI.SWAP (on the prefix volume, deleted when VI
ends) in 1 KB slots, on a stack of the lines before the window and a
stack of the lines after it.  j, k, ^F, ^B ... move the window at its
edges; / ? n N { } search on through the whole file; G, :N, marks and ''
jump anywhere; line numbers count from the file's start.  A range
(5dd, :100,200d, :%s/a/b/) is brought into memory whole, or refused with
a message if it does not fit (working through bigger ranges a window at
a time is still to come).  :w and ZZ write the whole file.  The window is
about 4 KB in Z80 mode, 12 KB in P-Code mode, 30 KB with the Harvard
layout; files up to about 125 KB.  New source VIPAGE.H on TOOLSRC:.
Also: p/P with an empty register no longer makes the next '.' loop for
ever.  The linker took segment lengths over 32767 bytes as negative (VI's
code segment is now 34 KB): CC.CODE and LINK.C, UTIL.C, TC.H updated.
TOOLS.BLK, TOOLSRC.BLK, UCSD-C.BLK and TCSRC.BLK updated; BIGGY unchanged.

VI IN MODULES (TOOLSRC, TOOLS)
---------------------------------------------------------------------------
VI.C (123 KB) was too big to edit with VI itself.  It is now VI.H (what
the modules share) and VIMAIN.C, VISCREEN.C, VITEXT.C, VICOLON.C,
VICMD.C, VIPAGE.C, VIUCSD.C (8 to 25 KB each; VIUCSD.H became VIUCSD.C,
VIPAGE.H keeps only the window's declarations).  @TOOLS compiles each
module (/Z /C) and links them (/L VI=...); in modules VI compiles in Z80
mode and the normal layout too (it needed P-Code mode with the Harvard
layout).  VI.CODE does the same as before.  TOOLS.BLK and TOOLSRC.BLK
updated.

BIGGY REVISION 1.16: CD AND DIR IN THE SHELL (BIGGY, TCEXTRA)
---------------------------------------------------------------------------
The UCSD-C shell (SYSTEM.SHELL on BIGGY, SHELL.C and SHELL.CODE on
TCEXTRA) has two commands of its own:
    CD #5  (or CD 5, CD VOL, CD *)   the prefix becomes unit 5's volume,
           as the Filer's Prefix does it (the OS's DKVID): the files of
           later commands, and of the programs they run, are there when
           they name no volume.  CD alone shows the prefix.
    DIR [VOL: or #5:][PATTERN]   the files of the prefix volume, or of
           VOL: or unit 5, whose names match the pattern: * or = any
           characters, ? any one (DIR *.C, DIR #9:, DIR TOOLSRC:VI*.C);
           size, date and kind, then the files and blocks used and free;
           a screen at a time (ESC stops).
VERSION.TEXT revision 1.16.  Big_Disk.BLK and TCEXTRA.BLK updated;
extracted files, report and manifest regenerated.

BIGGY REVISION 1.17: TYPE AND DELETE IN THE SHELL (BIGGY, TCEXTRA)
---------------------------------------------------------------------------
Two more commands in the UCSD-C shell:
    TYPE [VOL: or #5:]NAME   a text file on the console (no pause at a
           screenful); with wildcards (* = ?) each file that matches,
           under its name; a file that is not text: says so.
    DELETE (or DEL) [VOL: or #5:]PATTERN   deletes the files that match;
           with wildcards it lists them first and asks (one key: Y
           deletes, any other keeps them); a plain name: at once.
VERSION.TEXT revision 1.17.  Big_Disk.BLK and TCEXTRA.BLK updated;
extracted files, report and manifest regenerated.

WHICH DISK CC TAKES A FILE FROM (UCSD-C, TCSRC)
---------------------------------------------------------------------------
A source, an #include file or an @batch file named with a volume
(TOOLSRC:VI.H, #5:X.C, *X.H) is taken from that volume only; copies of
the same name elsewhere do not matter.  Named without one, CC reads the
directory of every disk unit (4, 5, 9..14):
    on one disk only          that one;
    on several                the one on the disk of the file that names
                              it (the including file; for a source, the
                              @batch file), else the one on the prefix
                              volume (the Filer's Prefix, the shell's CD),
                              else an error (message 117) that lists the
                              volumes, and the compile stops.
This replaces the old order for <x.h> (prefix, boot volume, UCSD-C:).
The code that looks (PP.C, segment FIND) is in memory only while it
looks.  UCSD-C.BLK (CC.CODE, TCMSGS.TEXT) and TCSRC.BLK (PP.C, MAIN.C,
TC.H) updated; BIGGY unchanged.

BIGGY REVISION 1.18: WHEREIS AND VOLUMES IN THE SHELL (BIGGY, TCEXTRA)
---------------------------------------------------------------------------
    WHEREIS [VOL: or #5:]PATTERN   the files that match (* = ?) on every
           disk on line, each with its unit, volume, size, date and
           kind, then how many on how many volumes; with a volume named,
           on that one only.
    VOLUMES (or VOLS)   every disk on line: unit, volume name, number of
           files, blocks used of the volume's size; the boot volume and
           the prefix volume are marked.
VERSION.TEXT revision 1.18.  Big_Disk.BLK and TCEXTRA.BLK updated;
extracted files, report and manifest regenerated.

BIGGY REVISION 1.19: COPY, MOVE AND RENAME IN THE SHELL (BIGGY, TCEXTRA)
---------------------------------------------------------------------------
    COPY SOURCE DEST   SOURCE is [VOL: or #5:]PATTERN (wildcards * = ?);
           DEST is a volume (#9:, TOOLSRC:), keeping the names, or for one
           file a new name ([VOL:]NAME; without a volume, the prefix).
           The copy keeps the original's kind (a .C file stays a text
           file), date and length; a file of that name there is replaced.
    MOVE SOURCE DEST   the same, then the original is deleted; on its own
           disk only its name changes.
    RENAME (or REN) [VOL: or #5:]NAME NEWNAME   on the same disk; refused
           when NEWNAME is there already.
VERSION.TEXT revision 1.19.  Big_Disk.BLK and TCEXTRA.BLK updated;
extracted files, report and manifest regenerated.

VI: PAGE UP, PAGE DOWN, HOME, END, INSERT, DELETE (TOOLS, TOOLSRC, UCSD-C)
---------------------------------------------------------------------------
The emulator types the L2 editor's commands for these keys (Page Down
>P, Page Up <P>, Home JB, End JE, Insert I, Delete D ^U ^C), which VI
took as its own commands.  VI now sets SYSCOM^.EXPANSION[1] to 25605
while it runs (PX_KEYS in PSYS.H, which also names the codes) and clears
it when it ends.  An emulator with the keys change (UCSD-C:
emulator/PSystemEngine-keys.patch, emulator/KEYS.md) then sends one code
each: Home 84H, End 85H, Insert 86H, Delete 87H, Page Up 88H, Page Down
89H, which VI already understands (start/end of the line, insert, delete
a character, a screen back/forward).  The L2 editor and every other
program get the keys as before.  TOOLS.BLK (VI.CODE), TOOLSRC.BLK
(VIUCSD.C) and UCSD-C.BLK (PSYS.H) updated; BIGGY unchanged.
The emulator does this from version 2.00 (UCSD-Pascal_Windows_Emulator);
UCSD-C.BLK (PSYS.H comment) and TOOLS.BLK (README.TEXT) say so.

GREP (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
TOOLS:GREP.CODE, source TOOLSRC:GREP.C (@TOOLS builds it after VI).  From
the shell:  GREP [-i] PATTERN [VOL: or #5:]FILES ...
    prints each line of a text file that matches as VOL:NAME:LINE: text,
    then how many lines in how many files.  Case is ignored unless -i is
    given (-i makes case count: the other way round from Unix).  FILES
    takes the wildcards * = ? and is looked for on every disk on line
    unless it names a volume.  PATTERN is a regular expression: . any
    character, [abc] [^abc] [a-z] a class, * + ? repeat what is before
    it, ^ $ the start and end of the line, \c the character c, \s a blank
    (the shell splits its words at blanks).
    GREP printf *.C     GREP -i ^int #9:*.H     GREP fopen\s*\( TOOLSRC:VI*.C
UCSD-C.BLK (PSYS.H: a comment) updated too; BIGGY unchanged.
GREP update: * in a PATTERN now means any characters, as in file names
(GREP vi*pageup *.C finds VI_K_PAGEUP); . is any one character, x+ and x?
still repeat, \* is a star.  TOOLS.BLK and TOOLSRC.BLK updated.

BIGGY REVISION 1.20: THE SHELL'S COMMAND HISTORY AND LINE EDITING (BIGGY, TCEXTRA)
---------------------------------------------------------------------------
The shell keeps its last 10 commands in #4:SYSTEM.CMDS (written before
each command runs, read when the shell starts or comes back from a
program), so they are there the next time too.  On its command line:
    Up / Down        the commands before / after (Down past the newest:
                     what was being typed)
    Left / Right     a character back / on
    Home / End       the start / end of the line
    Insert           switches between inserting (at the start of every
                     line) and typing over
    Delete           deletes the character at the cursor
    Backspace        deletes the one before it
    ESC              clears the line
Empty lines, BYE and a repeat of the newest are not kept.  Home, End,
Insert and Delete need emulator 2.00 or later (the shell asks for them
through SYSCOM^.EXPANSION[1] while it reads a line).
VERSION.TEXT revision 1.20.  Big_Disk.BLK and TCEXTRA.BLK updated;
extracted files, report and manifest regenerated.

BATCH FILES BUILD ONTO THE VOLUME THE RESULT BELONGS ON (TCSRC, TOOLSRC)
---------------------------------------------------------------------------
    TCSRC:BUILD.TEXT    /L UCSD-C:CC2=...     the rebuilt compiler goes
                        next to CC.CODE (rename it CC.CODE to use it)
    TCSRC:LIBS.TEXT     /J UCSD-C:TCLIB2=...  the rebuilt library goes
                        next to TCLIB.OBJ (rename it TCLIB.OBJ to use it)
    TOOLSRC:TOOLS.TEXT  /L TOOLS:VI=..., /L TOOLS:GREP=...  each tool is
                        linked straight onto TOOLS: (TOOLS: must be on line)
The objects (NAME.OBJ) stay on the source volume.  The README.TEXT files
of TCSRC: and TOOLSRC: say so.  TCSRC.BLK and TOOLSRC.BLK updated.

ONE BATCH FILE FOR EVERYTHING: TOOLSRC:ALL.TEXT (TOOLSRC, UCSD-C, TCSRC)
---------------------------------------------------------------------------
A batch file can now run other batch files: a line @OTHER runs
OTHER.TEXT, then the first one goes on.  TOOLSRC:ALL.TEXT is
    @TCSRC:BUILD     the compiler  -> UCSD-C:CC2.CODE
    @TCSRC:LIBS      the library   -> UCSD-C:TCLIB2.OBJ
    @TOOLS           every tool    -> TOOLS:
(prefix TOOLSRC:, X(ecute UCSD-C:CC, answer @ALL; TCSRC:, UCSD-C: and
TOOLS: on line).  An object (NAME.OBJ) now goes on its source's volume,
and /L and /J look for objects the way CC looks for sources, so BUILD's
and LIBS's objects stay on TCSRC:.  CC also no longer keeps memory from
one command to the next (link and join), which a run this long needs.
UCSD-C.BLK (CC.CODE, its README), TCSRC.BLK (MAIN.C) and TOOLSRC.BLK
(ALL.TEXT, README) updated.

VI: THE MOUSE WHEEL SCROLLS (TOOLS, TOOLSRC, UCSD-C)
---------------------------------------------------------------------------
With emulator 2.01 or later the mouse wheel scrolls VI's screen, 3 lines
a notch (as ^Y / ^E), in command mode; while typing, or on a : line, it
is ignored.  The emulator sends 96H (a notch away from you) and 97H
(towards you) only to a program that asks for one code per key, as VI
does (PSYS.H: KEY_WHEELUP, KEY_WHEELDN).  TOOLS.BLK (VI.CODE, README),
TOOLSRC.BLK (VIUCSD.C) and UCSD-C.BLK (PSYS.H) updated.

VI: A BLOCK CURSOR (TOOLS, TOOLSRC, UCSD-C)
---------------------------------------------------------------------------
With emulator 2.02 or later the cursor is a block while VI runs (its cell
inverted: green ground, the character black), easy to find; when VI ends
it is the usual line again.  VI asks for it with SYSCOM^.EXPANSION[1] =
25606 (PSYS.H: PX_KEYS_BLOCK; 25605, PX_KEYS, gives the keys alone, as the
shell uses).  TOOLS.BLK (VI.CODE, README), TOOLSRC.BLK (VIUCSD.C) and
UCSD-C.BLK (PSYS.H) updated.

BIGGY REVISION 1.21: A SMALLER PRINTF (BIGGY, UCSD-C, TCSRC, TCEXTRA, TCTESTS, TOOLS)
---------------------------------------------------------------------------
The library's printf (STDIO.C) uses much less stack: its working
procedure needed 51 words for its locals and now needs 16, because the
flags (- 0 + blank # l) are bits in one word, the digit buffer holds
just a long's 11 digits (the zeros a precision asks for are written,
not stored), and %f %e %g are formatted in a procedure of their own
that is on the stack only while a number is printed.  printf("%d")
takes 38 words (76 bytes) less stack in all; every program that uses
printf is about 500 bytes smaller.  %E and %G now print a capital E
for floats too.  Output is otherwise the same.
UCSD-C.BLK (TCLIB.OBJ), TCSRC.BLK (STDIO.C, LIBINT.H), TCTESTS.BLK
(PRINTF.C, a new test, and the relinked tests), TCEXTRA.BLK and
TOOLS.BLK (relinked programs) updated; Big_Disk.BLK: SYSTEM.SHELL
relinked, VERSION.TEXT revision 1.21.

CC NEEDS LESS MEMORY: cc @all FROM THE SHELL HAS 2,954 WORDS FREE, WAS 589 (UCSD-C, TCSRC, TOOLS, TOOLSRC)
---------------------------------------------------------------------------
The least free memory of a total rebuild -- the shell ($ at the Command:
prompt), then  cc @all  (TOOLSRC:ALL.TEXT: the compiler, the library, vi
and grep) -- was 589 words (compiling VICMD.C); it is 2,954 now (compiling
VICOLON.C; linking CC2.CODE 2,974, VITEXT.C 2,981, ...).  The compiler
changed, not what it makes: TCLIB.OBJ, BIGGY's SYSTEM.SHELL and the code
files of TCEXTRA and TCTESTS are byte for byte the ones already here.
  - printf/scanf format fix-up no longer loads a 2.3 KB code segment for
    every call of a variadic function; a switch's case labels are not two
    tables in memory that double at 64 cases; statements, parenthesised
    expressions and case-label runs take much less stack in the parser
  - expression nodes are 16 bytes (were 24); the linker allocates its code
    buffer after it has opened the object files, not before; code the
    passes do not need (the /L and /J commands, the message reader, the
    double conversions) is out of the segments that are always in memory
  - the preprocessor stores a macro in one block, and #includes in vi.h
    come before its 150 macros (opening a file needs 1,000 words of stack)
  - vi's < and > are a function of their own (VICMD.C), vi.h includes
    vipage.h first (VI.H), so VI.CODE is new too
UCSD-C.BLK (CC.CODE), TCSRC.BLK (the compiler's sources), TOOLS.BLK
(VI.CODE) and TOOLSRC.BLK (VI.H, VICMD.C) updated.  UCSD-C:
tools/shellalltest.py measures it (PSYS_MODE=z80 for the real thing).

UCSD-C VERIFY ON TWO VOLUMES: TCVERIF.BLK, TCEXPCT.BLK (new)
---------------------------------------------------------------------------
The UCSD-C Verify content is on two volumes that go with UCSD-C, TCSRC,
TCTESTS and TCEXTRA (units 5, 9, 10, 11; these two on 12 and 13):
TCVERIF: VERIFY.SCRIPT (the Verify keyboard script), RMFILES.C/.CODE;
TCEXPCT: NAME.EXPECT, what each of the 26 tests prints.  The script
compiles and runs every test where its source is, rebuilds the compiler
with @BUILD, checks CC2.CODE is IDENTICAL to CC.CODE, and runs HANOI with
CC2.  Passes in P-Code and Z80 mode (UCSD-C tools/tcverify.py).

CC FLUSHES THE CONSOLE AT EACH PASS (UCSD-C, TCSRC)
---------------------------------------------------------------------------
The name of the file CC is preprocessing, compiling or generating code
for is on the screen while the pass runs, not after it (a long pass
looked frozen).  cc @all from the shell: 2,898 words free at the least
(the flush costs 56).  UCSD-C.BLK (CC.CODE), TCSRC.BLK (MAIN.C) updated.

CC'S PASS LINES IN COLUMNS (UCSD-C, TCSRC)
---------------------------------------------------------------------------
Preprocessing NAME  (N free)  Compiling (N free)  Generating code (N free)
on one line of 97 characters: the source's name is padded to 18, the object
name is not repeated and "words" is left out, so a long volume and file
name no longer wraps.  The code is 22 bytes smaller.  cc @all from the
shell: 2,909 words free at the least.  UCSD-C.BLK (CC.CODE) and TCSRC.BLK
(MAIN.C) updated.

BINDERC: THE BINDER IN UCSD-C (TOOLS, TOOLSRC); VOLUMES REMOVED
---------------------------------------------------------------------------
BINDER.CODE (Big_Disk) has no Pascal source here, so BINDERC is a C
equivalent: TOOLS:BINDERC.CODE, source TOOLSRC:BINDERC.C (tool sources
live on TOOLSRC:; TOOLS: holds the programs).  BINDERC [FILE], or
X(ecute TOOLS:BINDERC, puts the GOTOXY procedure of a code file into
SYSTEM.PASCAL of the prefix volume; it makes the same SYSTEM.PASCAL as
BINDER (UCSD-C tools/bindertest.py, native and Z80 mode).
TOOLS.BLK and TOOLSRC.BLK updated.

Removed from the volume set: the *_pre_8byte_double volumes (earlier) and
U134.4_OS_SOURCE_v1.06, _v1.07 and _v1.10 (_v1.11 and the unnumbered
U134.4_OS_SOURCE.BLK remain).

CC BANNER [0.5] (UCSD-C, TCSRC)
---------------------------------------------------------------------------
CC starts with "UCSD-C compiler for UCSD Pascal II.0  [0.5]".  UCSD-C.BLK
(CC.CODE) and TCSRC.BLK (MAIN.C) updated.  Not regression tested (a banner).

S, NOT $, STARTS THE SHELL: BIGGY 1.22, U134.4_OS_SOURCE_v1.12 (new)
---------------------------------------------------------------------------
At the Command: prompt the key that runs *SYSTEM.SHELL (the UCSD-C shell) is
now S; the ? prompt says S(hell.  U134.4_OS_SOURCE_v1.12.BLK is v1.11 with
SYSSEGS.B.TEXT GETCMD's '$' changed to 'S' (the command set, the CASE label
and the ? text) and VERSION.TEXT.  GETCMD's segment is 3118 bytes (was
3176: the CASE table is smaller); the rest of SYSTEM.PASCAL is as built
from v1.11.  Big_Disk.BLK (BIGGY) revision 1.22: SYSTEM.PASCAL is the OS
of v1.12 (compiled with the emulator's compiler from the BLK's files);
SYSOLD.PASCAL stays the 1.10 OS; VERSION.TEXT says 1.22.  UCSD-C.BLK and
TCSRC.BLK: README texts say S.  Not regression tested (UCSD-C's
scripts and tests type S now).

VI IS FASTER (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
vi compares the screen's rows only when something they depend on changed
(a cursor move within the screen redraws nothing but the cursor: about 4
times faster), puts the cursor codes (FGOTOXY of BIGGY 1.11 or later) into
the output buffer instead of a flush and a call per row, and polls the
keyboard every 8th row (a page of text about 30% faster).  TOOLS.BLK
(VI.CODE) and TOOLSRC.BLK updated.  Checked: UCSD-C tools/viscreentest.py
(every screen the same as before, paged and not) and tools/vitest.py (native
and Z80 mode).

VI SCROLLS WITH THE EMULATOR'S SCROLL CODES (UCSD-C, TOOLS, TOOLSRC)
---------------------------------------------------------------------------
Emulator 2.03 (UCSD-Pascal_Windows_Emulator) scrolls the console on request
(ESC [ n S, ESC [ n T, ESC [ top ; bottom r; a program stores 25607 in
SYSCOM^.EXPANSION[1] and the emulator answers 25608).  vi uses them: j or k
at the screen's edge, ^E, ^Y, the mouse wheel and a short ^D / ^U draw only
the rows that came in, not the whole screen.  A page (^F, ^B, Page Down,
Page Up) still draws almost every row.  With an older emulator vi works as
before.  vi's window in Z80 mode is 2.8 KB (was 3 KB: the code is 500 bytes
bigger).  UCSD-C.BLK (psys.h), TOOLS.BLK (VI.CODE), TOOLSRC.BLK updated.

VI SHOWS ITS FIRST SCREEN AT ONCE; THE LIBRARY READS A BLOCK AT A TIME (BIGGY 1.23, UCSD-C ...)
---------------------------------------------------------------------------
vi no longer reads the whole file before it draws: the first screen is up in
0.4 s in Z80 mode for a 94 KB file (it was 20 s); the rest of the file is read
while vi waits for a key, when the window needs it, and all at once by G, a
search, a : command and :w (the status line's line total counts what is loaded
until then).  A file with a line over 1023 characters or more than 128 chunks
that is found out only after the screen is up stays as far as it was loaded and
:w refuses it.  The UCSD-C library's fread, fgets and fwrite (to the console)
work a block at a time (the P-System's SCAN and block moves), memchr too: vi's
loading, grep, the shell.  vi's calls within the program are 2-byte (#pragma
segment MAIN): 690 bytes less code; its window in Z80 mode stays 2.8 KB.  The
Windows emulator is not changed.  UCSD-C, TCSRC, TCEXTRA, TCTESTS, TOOLS,
TOOLSRC (everything relinked with the new library) and Big_Disk.BLK
(SYSTEM.SHELL, revision 1.23) updated.  cc @all from the shell: least free memory
2,900 words (was 2,909: vi.h and vipage.h have a few more declarations).

VI PAGE DOWN IN A SMALL WINDOW (UCSD-C, TCSRC, TCEXTRA, TCTESTS, TOOLS, TOOLSRC)
---------------------------------------------------------------------------
Page Down / Up showed a few lines and then nothing (Z80 mode, window 2.5 KB):
vi kept a screen of text on both sides of the cursor, which the window cannot
hold.  Now the screen comes first, then half a screen above it, then the rest
below the cursor; a scroll moves as far as the window allows and brings more in.
Swap file writes go a block at a time.  KNOWN: cc @all least free memory is
2,613 words with this library (2,900 before); a fix follows.

CC @ALL MEMORY BACK TO 2,900 WORDS (UCSD-C, TCSRC, TCEXTRA, TCTESTS, TOOLS, TOOLSRC)
---------------------------------------------------------------------------
The block-at-a-time library functions had cost the compiler 240 words: fread
and a fwrite for vi are now a library module of their own (stdioblk.c) that
only vi carries; the compiler and the other programs have the plain ones.
vipage.c is two modules.  cc @all from the shell: 2,900 words free at the least.

VI HAS ITS OWN SMALL FORMATTER (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
vi no longer links the library's printf (2.8 KB of code): its window in Z80 mode
is 4.3 KB, was 2.5 KB (a Page Down page is full more often).  TOOLS.BLK
(VI.CODE) and TOOLSRC.BLK (VI.H, VIUCSD.C, ...) updated.

VI SCROLLS UP WITH LINE FEEDS ON ANY CONSOLE (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
Without the emulator 2.03 scroll codes (older emulators), vi scrolls the screen
up with line feeds sent from the last row and draws only the rows that come in
(j past the bottom, ^E, a short ^D); scrolling down still redraws.  With 2.03 the
scroll codes are used as before.  TOOLS.BLK (VI.CODE) and TOOLSRC.BLK updated.

VI SCROLLS WHEN THE WINDOW MOVES TOO (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
j at the bottom of the screen repainted every row about every other time: a chunk
of the file loaded into the window at the same moment hid the scroll.  vi now finds
the scroll by the top line's line number.  TOOLS.BLK (VI.CODE), TOOLSRC.BLK updated.

VI STATUS LINE SHOWS ITS WINDOW; A CUT-SHORT REPAINT STILL SCROLLS (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
The status line ends with  w<a>+<b> b<lines>/<chunks> a<lines>/<chunks> [L]  : the bytes
of vi's memory window above and below the cursor, what is parked before and after the
window, L while loading.  Screen rows now remember their line numbers, so a repaint that
a typed-ahead 'j' interrupted no longer makes the next ones repaint every row; they scroll.
TOOLS.BLK (VI.CODE) and TOOLSRC.BLK updated.

VI: WINDOW INFO AT THE RIGHT; MOUSE WHEEL SCROLLS ONCE (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
The window information (w.. b.. a.. L) is at the far right of the status line.  Wheel
notches that are waiting are added up (3 lines each) into one scroll and one repaint.
TOOLS.BLK (VI.CODE) and TOOLSRC.BLK updated.

VI: THE WHEEL WAITS ABOUT 70 ms FOR THE NEXT NOTCH (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
Wheel notches that come within about 70 ms of each other make one scroll and one repaint
(it was one tick).  TOOLS.BLK (VI.CODE) and TOOLSRC.BLK updated.

VI: TYPING ON A LONG LINE REFRESHES ONE ROW (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
Putting a character in or taking one out of a line used to make vi format and sum all rows
of the screen again after every key (0.23 s a key in the Z80 emulator, more with a full
screen of long lines; typed-ahead keys piled up).  Now only the row of the edited line is
checked (0.035 s).  TOOLS.BLK (VI.CODE) and TOOLSRC.BLK updated.

VI KNOWS WHEN KEYS ARE WAITING (EMULATOR 2.04) (TOOLS, TOOLSRC, UCSD-C)
---------------------------------------------------------------------------
kbhit() (UNITBUSY) is always false on this system, so vi never saw typed-ahead keys and
repainted after every key.  Emulator 2.04 keeps the number of keys waiting in
SYSCOM^.EXPANSION[2] (a program asks with 25609, PX_KEYS_AHEAD in PSYS.H, and gets 25610);
vi uses it: no repaint while keys wait (typing, j, the mouse wheel: one repaint after a
burst).  62 typed spaces: 3.0 s -> 1.0 s in the Z80 emulator.  With an older emulator vi works
as before.  TOOLS.BLK (VI.CODE), TOOLSRC.BLK, UCSD-C.BLK (PSYS.H) updated.

VI REQUIRES EMULATOR 2.04; THE FALLBACKS ARE GONE (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
vi no longer works around older emulators: no line-feed scrolling, no PX_KEYS_SCROLL /
PX_KEYS_BLOCK steps, no kbhit.  On an emulator before 2.04 it prints "vi needs emulator
2.04 or later" and ends.  TOOLS.BLK (VI.CODE), TOOLSRC.BLK updated.

THE BREAK KEY: ` (BIGGY 1.24, EMULATOR 2.05)
---------------------------------------------------------------------------
SYSTEM.MISCINFO and NEW.MISCINFO on BIGGY: have the backquote as CRTINFO.BREAK (it was none;
^C is EOF/ETX and stays).  Emulator 2.05 acts on it: typed while a program runs and has not
read a key for 1.5 s (a loop that never ends, a long grep), it stops the program with the
run-time error "Program interrupted by user" (press <space>), back at the command level.  A
` typed at a prompt or soon after the program read a key (vi's mark command) is an ordinary
key.  Big_Disk.BLK updated (the same disk as BIGGY.zip in UCSD-C).

VI: show_help() REMOVED (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
show_help() and what called it are gone from vi: the :features command and the -H / --
options (they now give the usage message like any unknown option).  TOOLS.BLK (VI.CODE)
and TOOLSRC.BLK updated.

GREP IS 20 TIMES FASTER (TOOLS, TOOLSRC)
---------------------------------------------------------------------------
GREP already read the file two blocks at a time (FBLOCKIO), but then looked at every character
in P-code and tried the pattern at every position with three calls.  Now a line is found with
the SCAN-based memchr (CR, DLE), a line without the pattern's first character is skipped without
formatting, a table says which characters a match can begin with, and the pattern is compared
with one call a step: 100 KB of source, a pattern that is not there: 24 s -> 1 s in the Z80
emulator (0.1 s native); a class first ([z]zqq) 34 s -> 5 s.  The same lines as before.
TOOLS.BLK (GREP.CODE) and TOOLSRC.BLK (GREP.C) updated.

SHELL: > >> < REDIRECTION AND | PIPES (BIGGY 1.25: SYSTEM.SHELL; UCSD-C, TCSRC, TCEXTRA, TCTESTS, TOOLS, TOOLSRC)
---------------------------------------------------------------------------
COMMAND >FILE puts what a command writes into FILE (>>FILE appends), COMMAND <FILE is its standard
input, A | B | C runs the programs one after the other with each one's output as the next one's
input (a text file #4:PIPE1.TEXT / PIPE2.TEXT, gone when the last one ends).  It works for the
shell's own commands (DIR *.C >LIST.TEXT) and for a program whose main has argc and argv -- the
library's startup takes >NAME and <NAME off its command line (new library module REDIRECT, with
freopen; stdin and stdout are closed at exit when they are files): GREP PAT FILES >OUT.TEXT,
DIR #5:= | GREP .C.  GREP with no FILES reads its standard input.  A name ending in .TEXT is a text
file (what TYPE and the Editor read), any other is raw bytes.  \> \< \| are ordinary characters.
TCLIB.OBJ, TCLIB2 and the programs built with it changed; cc @all is at 2,929 words (it was 2,900).

(The shell's builtin names are a table now: the compiler in the P-System could not compile the long || chain, SHELL.C on TCEXTRA.  SYSTEM.SHELL, TCEXTRA, TOOLSRC etc. rebuilt.)

CAT (TOOLS:CAT.CODE, TOOLSRC:CAT.C)
---------------------------------------------------------------------------
CAT [-AbeEnstTuv] [FILE ...] from the shell: every option of cat(1) except the long ones (--show-all
and so on).  -A -vET, -b number the non-empty lines, -e -vE, -E $ at each line's end, -n number all
lines, -s one empty line for several, -t -vT, -T tabs as ^I, -u ignored, -v control characters as
^X (DEL ^?) and bytes of 128 and up as M-x; joined (-bn, -vET), -- ends the options.  No FILE or -:
the standard input, so the shell's < and | work (DIR #5:= | CAT -n).  .TEXT, .C and .H files are
text, any other file is read as the bytes it holds.  Checked against the host's cat option by option.

HEXDUMP (TOOLS:HEXDUMP.CODE, TOOLSRC:HEXDUMP.C)
---------------------------------------------------------------------------
HEXDUMP [-i] [FILE ...] from the shell (no FILE or -: the standard input; the files are one stream).
A line: the offset in hex, 16 bytes in hex with a blank between them and two more after the 8th, then
the bytes as characters (. for the unprintable):
  00000000  48 65 6C 6C 6F 20 77 6F   72 6C 64 0A 00 01 02 03  Hello world.....
-i: Intel Hex, 16 data bytes a record (:LLAAAATTDD..CC), an extended linear address record every
64 KB, the end record :00000001FF (HEXDUMP -i A.CODE >A.HEX).  .TEXT, .C and .H files are text, any
other file is read as the bytes it holds.  The Intel Hex of a 66 KB file is read back by the host's
objcopy -I ihex byte for byte.

OBJCOPY, MORE, LESS (TOOLS:, sources on TOOLSRC:)
---------------------------------------------------------------------------
OBJCOPY [-I ihex|hexdump] [-O binary] [INFILE [OUTFILE]]: HEXDUMP's output (either form) back into the
bytes; the offsets place them (gaps are filled with 0 bytes), Intel Hex checksums are checked; the
standard input / output without names (HEXDUMP -I A.CODE | OBJCOPY - B.CODE).  UCSD files do not keep a
length: a file that is not .TEXT/.C/.H is whole blocks, the last one filled up with 0 bytes.
MORE [-N] [-s] [-i] [+N] [FILE ...]: a screen at a time with a --More--(NN%) prompt (SPACE, RETURN, d,
/text, n, =, h, q).  LESS [-NSiF] [+N] [FILE ...]: forwards and backwards (SPACE/f, b, RETURN/j, k, d, u, g,
G, Ng, N%, /text, ?text, n, N, :n :p :x, =, h, q; PgUp/PgDn/Home/End and the mouse wheel), any size of
file: it reads 1 KB pages as the keys need them and keeps a sparse index of line starts.  LESS uses the
console's scroll codes (emulator 2.04).  Both take the standard input (DIR | LESS).

^S AND ^Q STOP AND START THE CONSOLE OUTPUT (EMULATOR 2.06)
---------------------------------------------------------------------------
BIGGY's SYSTEM.MISCINFO already had ^S as CRTINFO.STOP; nothing acted on it.  Emulator 2.06 does:
^S typed while a program is running and not waiting for a key stops its console output (the program
waits in its next write), ^Q (also what the arrow keys' Left sends) starts it again; the status bar says
"Output stopped (^S) -- ^Q goes on".  At a prompt, or while a program waits for a key, both are ordinary
keys.  No disk changed.  (Break is `, as before: it ends the program.)

MAN (TOOLS:MAN.CODE, TOOLS:MAN.TEXT, TOOLSRC:MAN.C)
---------------------------------------------------------------------------
MAN [-l] [-k WORD] [NAME ...] from the shell: the manual page of a program on TOOLS: -- what it is for
and every option and key (VI, GREP, CAT, HEXDUMP, OBJCOPY, MORE, LESS, MAN, BINDERC, and the SHELL's
commands, redirection and pipes).  MAN alone lists the pages, -k WORD finds the ones with WORD in them,
a long page stops at --More-- (SPACE, RETURN, q); MAN VI | LESS to go back and forth.  All the text is
the one file MAN.TEXT beside MAN.CODE (one directory slot): a page is a "%% NAME" line and what follows;
the head of MAN.TEXT says how to add one.  The sources keep it as ports/man/MAN.TEXT in UCSD-C, and
tools/mkvolume.py refuses to build TOOLS: when a program on it has no page.

SED AND DIFF (TOOLS:SED.CODE, TOOLS:DIFF.CODE; sources on TOOLSRC:; pages in MAN.TEXT)
---------------------------------------------------------------------------
SED [-nEsur] [-i[SUFFIX]] [-e SCRIPT] [-f FILE] [SCRIPT] [FILE ...]: a stream editor.  Addresses (N $ /re/
first~step ranges addr,+N addr,~N 0,/re/ and !), the commands { } = a b c d D g G h H i l n N p P q Q r s t T
w x y z : #, s with the flags g p N i w and & \1..\9 \n \U \L \u \l \E, y, in basic and (-E) extended regular
expressions with groups and back references (SEDRE.C), -s and -i[SUFFIX] (the original kept as NAME with the
suffix before the extension).  The shell takes < > | itself: write \< \> \| or use -f.  Checked against GNU sed
on 150 scripts.  DIFF [-iwbBqs] [-u|-U N|-c|-C N] FILE1 FILE2: what differs between two text files, normal,
unified or context form, status 0/1/2, files of any size (a 40-line look-ahead for common lines: always a
correct diff, patch-able, not always the shortest); checked against the host's diff and patch.

WC, LC AND PATCH (TOOLS:WC.CODE, TOOLS:LC.CODE, TOOLS:PATCH.CODE; sources on TOOLSRC:; pages in MAN.TEXT)
---------------------------------------------------------------------------------------------------------
WC [-clmwL] [FILE ...]: the lines, words and bytes of files (-L the longest line, tabs to multiples of 8), a
total for several files, the standard input for no FILE or -; the numbers equal the host's wc.  LC
[-1xFsrSC] [VOL: | #n:][PATTERN ...]: the file names of a disk in columns as wide as the console, sorted, down the
columns (-x across), -F marks CODE files, -s sizes, -r reversed, -S by size; one name a line into a file or a
pipe (-C forces columns); "lc" was taken as Plan 9's lc, not a line count.  PATCH [-RsbClN] [-F N] [-pN] [-o OUT]
[-i PATCHFILE] [FILE]: applies normal, unified and context diffs (DIFF's or the host's): hunks that moved,
fuzz up to 2, rejects in NAME.REJ.TEXT, -R, -b (NAME.ORIG.TEXT), -o, -C, names from the headers, hunks of up to
190 lines.  Checked against the host's diff output in all five forms.

VI SAVE FIX, WC WILD CARDS (TOOLS:VI.CODE, TOOLS:WC.CODE)
---------------------------------------------------------
VI: after an edit (x, dd ...) :w and ZZ stopped the emulator with STK OFLOW and left the file as it was.  The
memory vi sets aside for saving a file (a 1 KB page and a file information block) had been handed to the
read of the file being loaded; when that read was closed nothing took the reserve back, a yank then used the
freed block, and the save's fopen had to take new memory, leaving the stack too little for FOPEN.  The reserve
is now taken again when the file being read is closed.  The status line shows the byte count after a :w
(%ld was not understood).  WC: the names may have the wild cards of DIR (WC *.C, WC #5:*.TEXT).

GREP -n (TOOLS:GREP.CODE)
-------------------------
GREP [-i] [-n] PATTERN [[VOL: | #n:]FILE ...]: -n prints the lines that do NOT contain the pattern (-in and -ni
both work), from files and from the standard input; the count line at the end counts the lines printed.

VI REMEMBERS WHERE IT LEFT A FILE (TOOLS:VI.CODE, TOOLS:MAN.TEXT)
-----------------------------------------------------------------
On leaving a text file (.TEXT, .C, .H) that was saved or not changed, vi writes the cursor's line and column
into 7 bytes of the file's 1 KB header page: 'V' 'I' 1, column, line (2 bytes), check, at byte 1000 -- the 892
bytes at the end of the Pascal Editor's page zero (HEAD.TEXT: FILLER) that the Editor never uses.  The next VI
of the file starts at that place (VI -c CMD wins; a file that has become shorter opens at its last line).  When
vi saves a file the library makes a new, empty header page; vi now puts the old one (the Editor's markers,
environment and dates) into a spare slot of VI.SWAP first and writes it back, so the Editor's information
survives vi's saves too (it was lost before).  If the Editor starts a file whose page it has not used it
clears the page and the place is gone: nothing else changes.  Emulator: any.

VI: SAVING TO THE PREFIX VOLUME (TOOLS:VI.CODE)
-----------------------------------------------
The UCSD system gives a new file the largest free piece of the disk, so VI.SWAP (opened when vi starts) took the
whole free area of the prefix volume and the file :w writes found no room ("I/O error") when it was on the same
disk.  VI.SWAP is now made the size the file needs -- the file's size and 25 KB -- by writing its last block and
closing it (the system keeps the size written), then opened again to read and write; the chunk tables are sized by
it too (77 entries instead of 128 for a 60 KB file), which keeps vi's small Z80 window.  Vi's own place record no
longer needs a number-to-text conversion: the jump goes straight to the line.  Emulator: any.

VI: SLOWNESS IN Z80 MODE FIXED; THE PLACE IS IN THE MIDDLE OF THE SCREEN (TOOLS:VI.CODE)
-----------------------------------------------------------------------------------------
The VI of the previous entry was slow and showed ~ rows in Z80 mode: its chunk table (one entry for each piece of
the file kept in VI.SWAP) was sized by the file but the chunks are only about half full, so the table filled and
vi could not move its window; and the window had shrunk (the new code) until it could not hold the screen and the
margin vi keeps, so every key moved chunks in and out.  The table is now two entries to a KB of the file (and
VI.SWAP a slot to an entry), the margin is made smaller when the window cannot hold it, the header code is leaner
(6 bytes: 'V' 'I' 1 column line-low line-high), and a file over 32 KB shows its size in K after :w.  The place
a file is opened at is in the middle of the screen.  Emulator: any.

VI BACK TO THE SAVE FIX (TOOLS:VI.CODE)
---------------------------------------
VI is back to the version of "VI SAVE FIX, WC WILD CARDS" above (UCSD-C commit a525be8): the remembered place
in the header page, the sized VI.SWAP and chunk table and the smaller margin are taken out, to go forward again one
change at a time.  The other tools are as they were (GREP -n stays).

VI OPENS A FILE WHERE IT WAS LEFT (TOOLS:VI.CODE, TOOLS:MAN.TEXT)
-----------------------------------------------------------------
Step 1 after going back to the save fix.  On leaving a text file (.TEXT, .C, .H) that was saved or not changed,
vi writes the cursor's line and column, in binary, into 6 bytes of the file's 1 KB header page: 'V' 'I' 1,
column, line-low, line-high at byte 1000 -- in the 892 bytes at the end of the Pascal Editor's page zero that
the Editor never uses; the rest of the page is read and written back as it was.  The next VI of the file starts
at that place with the line in the middle of the screen (VI -c CMD wins; a file that has become shorter opens at
its last line).  VI.SWAP is unchanged (it still takes the largest free area of the prefix volume).  Cost: about
450 bytes of vi's window in Z80 mode (3236 -> 2788 bytes).  Emulator: any.

VI: THE PLACE IS KEPT AFTER ZZ; THE "L" GOES WHEN THE FILE HAS LOADED (TOOLS:VI.CODE)
-------------------------------------------------------------------------------------
ZZ after a change wrote the file but left vi's "modified" mark set, so the end of the session did not write the
place into the header page (only :w, or leaving an unchanged file, did): fixed.  A big file goes on loading while
vi waits for a key; when it is all in, the status line is now drawn again -- the total number of lines, and no
"L" (still loading) at its right end.  Before, both changed only at the next key.  Emulator: any.

VI: NO -R OR -c; THE RESTART LINE IS IN THE MIDDLE IN Z80 MODE TOO (TOOLS:VI.CODE, TOOLS:MAN.TEXT)
--------------------------------------------------------------------------------------------------
VI has no options now: VI [FILE ...] (-R read-only, -c CMD and EXINIT are gone).  That gives 634 bytes of code
back to vi's window in Z80 mode (3000 -> 3634 bytes), with the 1 KB reserve kept, and the window can now hold
the half screen above the remembered line: a restart (like typing NG at once) puts it in the middle of the
screen in Z80 mode as well, with no "~" rows.  The chunk table is sized by the file (two entries to a KB, plus
24).  VI.CODE is 72 blocks.  Emulator: v2.06.

VI: NO :e OR :f/^G; UNUSED CODE OUT; A SAVE ON THE PREFIX VOLUME WORKS (TOOLS:VI.CODE, TOOLS:MAN.TEXT)
-----------------------------------------------------------------------------------------------------
:e NAME, :e! and :f, ^G are gone (about 470 bytes of code back for vi's window), and so is the code of the
features that were switched off (signals, read-only, window-size queries, locale and 8-bit printing, shell
escapes).  VI.SWAP, vi's temporary file on the prefix volume, is now the size of the file plus 25 KB: vi
writes its last slot, closes it (the rest of the free area is free again) and opens it again to read and
write.  Before, it kept the volume's largest free area, so :w or ZZ of a file on the prefix volume said
"Write error: I/O error".  Vi's window in Z80 mode is about 4 KB (4040 bytes).  VI.CODE is 72 blocks.
Emulator: v2.06.

VI OPENS A COMPILER'S LISTING (TOOLS:VI.CODE, TOOLS:MAN.TEXT)
-------------------------------------------------------------
VI SYSTEM.LIST (287 blocks) and VI SETUP-ALL.LIST (152 blocks) said "cannot be loaded": a listing is a data
file whose lines end in CR, which vi did not take as a line's end, so the whole file was one line too long for
it.  In a file that is not text (not .TEXT, .C or .H) vi now takes a CR as the end of a line and writes CRs
back when it saves; the NULs that fill out a data file's last block are dropped when it is read.  Files up to
about 185 KB (it was 125 KB: SYSTEM.LIST is 146 KB).  Emulator: v2.06.

VI: THE WINDOW KEEPS MOVING IN A BIG FILE (TOOLS:VI.CODE)
---------------------------------------------------------
In SYSTEM.LIST, 687G and then some Up arrows stopped at the top of vi's window: Up, Page Up and a ? search
no longer brought in the lines above.  As the window moves, the lines it leaves behind are put in VI.SWAP a
chunk at a time, and those chunks were often only part full, so VI.SWAP (the file and 25 KB) ran out of room.
Lines that go out now join the chunk next to them when they fit.  Emulator: v2.06.

VI: PAGE UP IN A BIG FILE (TOOLS:VI.CODE)
-----------------------------------------
In SYSTEM.LIST in Z80 mode, after 687G, Page Up (^B) moved a few lines and then stuck.  In Z80 mode vi's window
holds not much more than a screen of this file; to bring in the lines above, vi kept the whole screen and had
nothing else to put out.  It now also puts out the lines that are about to leave the bottom of the screen.
Emulator: v2.06.

VI: A JUMP IN A BIG FILE PUTS THE LINE IN THE MIDDLE OF THE SCREEN (TOOLS:VI.CODE)
---------------------------------------------------------------------------------
In SYSTEM.LIST in Z80 mode, 687G put line 687 at the top of the screen.  Vi's window there holds not much
more than a screen, and it asked for a whole screen above and below the line; now it asks for the lines the
screen will show (as it was, scrolled just enough, or the line in the middle).  When a whole 1 KB piece of
the file has no room, the lines of it that are wanted come in and the rest stays in VI.SWAP.  Emulator: v2.06.

VI: SYSTEM.LIST OPENS WITH A FULL SCREEN AGAIN (TOOLS:VI.CODE)
--------------------------------------------------------------
The previous VI opened SYSTEM.LIST in Z80 mode with half a screen and "~" rows: the code that brought in part
of a chunk took about 450 bytes from vi's window.  It is taken out, and vi's chunk table now has no more
entries than VI.SWAP has slots, which gives 144 bytes back: the window for SYSTEM.LIST is 3200 bytes (it was
3048 before the centring change).  687G puts line 687 on row 18 of 44 in Z80 mode (in the middle in P-Code
mode); Page Up works.  Emulator: v2.06.

NO DUPLICATE DEFINITIONS (UCSD-C:PSYS.H, TCEXTRA:SHELL.C, TOOLSRC: VI.H, VIPAGE.H, LC.C, WC.C)
----------------------------------------------------------------------------------------------
No macro is defined twice to the same value any more: vi.h writes its settings common to the P-System and
Linux builds once; PG_MAXCH is only in vipage.h; OS_DKVID, OS_SYVID (the prefix and system volume words of the
OS) and MAXDIR (77, the files a directory holds) are in PSYS.H instead of the shell, LC and WC.  The programs
compile to the same code (TOOLS and Big_Disk are unchanged).  Emulator: any.

UNITS[] IN THE LIBRARY; VI READS NO OPTIONS (UCSD-C, TCSRC, TCEXTRA, TOOLS, TOOLSRC, Big_Disk)
---------------------------------------------------------------------------------------------
units[], the list of disk units (4, 5, 9 .. 14), is now one library module (TCSRC:UNITS.C, in TCLIB.OBJ,
declared in PSYS.H) instead of a copy in the shell, LC, WC and GREP.  Vi has no options, so it no longer
carries the code for them (the -c commands' table, the Linux build's getopt), and it no longer looks for the
screen size in an environment the P-System does not have: 412 bytes more for vi's window in Z80 mode (3892 ->
4304 bytes for a small file; SYSTEM.LIST 3200 -> 3612).  Emulator: v2.06.

VI ALWAYS PAGES (TOOLSRC: THE VI SOURCES)
-----------------------------------------
The switch ENABLE_FEATURE_VI_PAGING and the code for a vi that holds the whole file in memory are taken out:
vi always keeps a window of the file and the rest in VI.SWAP.  VI.CODE is unchanged (TOOLS and Big_Disk are
the same); only the sources on TOOLSRC are shorter.  Emulator: any.

VI WITHOUT FEATURE SWITCHES (TOOLSRC: THE VI SOURCES)
-----------------------------------------------------
The switches left from BusyBox (ENABLE_FEATURE_VI_*, USE_FEATURE_VI_*) and VI_ROW_SUMS are gone: the :
commands, yank and marks, search, ".", :set and the screen kept as row checksums are always there, and the
code of the cursor-motion optimisation that was switched off is taken out.  VI.CODE is unchanged (TOOLS and
Big_Disk are the same); only the sources on TOOLSRC are shorter.  Emulator: any.

VI: NO STRING COPY FOR A :/PATTERN/ ADDRESS (TOOLS:VI.CODE)
-----------------------------------------------------------
A : command's /pattern/ address (:/abc/d) was copied into a new string for the search; the pattern is now
ended where it is in the command line and the / put back afterwards, and the search beyond vi's window is
made once, not twice.  xstrndup is gone: 68 bytes more for vi's window in Z80 mode (4304 -> 4372).
Emulator: v2.06.

VI: PATTERN NOT FOUND (TOOLS:VI.CODE)
-------------------------------------
A : command with a /pattern/ address that matches no line now says "Pattern not found" and does nothing.
Before, the address was dropped and the command took the current line: :/nomatch/d deleted it.  (The search
goes forward from the cursor, so a pattern only above it is not found either.)  Emulator: v2.06.

THE OBJECT FILE FORMAT DOCUMENTED (TCSRC:OBJFORMAT.TEXT)
--------------------------------------------------------
TCSRC:OBJFORMAT.TEXT describes the UCSD-C object file (NAME.OBJ, UCSD-C:TCLIB.OBJ): the records a module is
made of (TCOB, then M, P, D, U, G, E), a procedure's image, the five kinds of places the linker fills in, how
the linker reads the files and links a program, ASSERT.OBJ decoded byte by byte, and the linker's messages.
TCSRC's README.TEXT points to it.  Emulator: any.

VI: A /PATTERN/ ADDRESS GOES AROUND THE FILE (TOOLS:VI.CODE)
------------------------------------------------------------
A : command's /pattern/ address now searches as vi does: from the line after the cursor to the end of the
file, then around from its start, the cursor's own line last (:/x/d on a line with x takes the next line
with x).  So :/line 20:/d with the cursor below line 20 finds it, also when line 20 is outside vi's window;
"Pattern not found" only when no line matches.  Emulator: v2.06.

KRUNCH, AND THE SHELL'S DIR /E (TOOLS:KRUNCH.CODE, TCEXTRA:SHELL, Big_Disk:SYSTEM.SHELL, TOOLSRC:KRUNCH.C)
---------------------------------------------------------------------------------------------------------
KRUNCH [-y] [VOL: | #n] moves the files of a disk down so that its unused blocks become one area at its end,
as the Filer's K(runch); it asks first (one key, Y) unless -y.  It may move code files that are running --
SYSTEM.PASCAL, the shell, KRUNCH itself -- and tells the operating system where they went (SYSCOM's segment
table, and the place pexec comes back to); it will not krunch the disk its own output goes to.  MAN KRUNCH.
The shell's DIR has /E (extended): each file's first block and the bytes in its last block, and the unused
areas between the files, where they are (DIR /E #5:, DIR #4: /E).  Emulator: v2.06.

THE DISK AND DIRECTORY FUNCTIONS IN THE LIBRARY; CC'S TEMPORARY FILES (UCSD-C, TCSRC, TCEXTRA, TOOLS,
TOOLSRC, Big_Disk)
-----------------------------------------------------------------------------------------------------
The shell, LC, WC, GREP and KRUNCH each had their own copy of the functions that read a disk's directory,
find a volume's unit, name the prefix volume and match wild cards.  They are now one library module,
TCSRC:DIRS.C (in TCLIB.OBJ, with units[]), declared in the new header UCSD-C:DIRS.H: units[], dirread,
dirwrite, direntname, volunit, prefixvol, namesame, wildmatch.  CC now removes its temporary files
(TCTEMP.TEXT, TCTEMP.IR) before and after each source: with CC's output on the same disk (CC @LIBS | GREP
...) the old and new temporary files had to share what space was left, and a big source's intermediate file
could come out truncated.  Emulator: any.

SUB-VOLUMES, PHASE 1: PATHS, MKDIR, CD PATH (UCSD-C, TCSRC, TCEXTRA, TOOLS, TOOLSRC, Big_Disk)
-----------------------------------------------------------------------------------------------
A sub-volume is a Data file whose own blocks 2..5 hold a UCSD directory: a volume (77 files) inside a
file, its block numbers counted from the file's first block.  Its files are named VOL:A/NAME or
VOL:/A/NAME, and sub-volumes nest (VOL:/A/B/NAME).  The library (TCSRC:DIRS.C, STDIO.C) resolves such
paths in fopen and remove, so every UCSD-C program reads and writes them.  The shell: MKDIR NAME [BLOCKS]
makes one (100 blocks unless BLOCKS); CD VOL:/A sets the path for names without a volume (CD .. goes up,
CD VOL: leaves it), for the shell and the programs it runs (pexec passes it); DIR, TYPE, DELETE and
WHEREIS take paths.  Not yet: COPY, MOVE, RENAME, the wildcards of GREP, LC and WC, CC's search for sources
in a path, GROW and SHRINK.  The volumes stay readable by the Filer and the OS (a sub-volume is an ordinary
data file).  MAN SHELL.  Emulator: v2.06.

THE SHELL: DIR AND CD ON A SUB-VOLUME'S NAME, RMDIR (TCEXTRA, TOOLS, TOOLSRC, Big_Disk)
--------------------------------------------------------------------------------------
DIR A lists what is in the sub-volume A (before, A had to be written A/ or #5:/A/), and DIR marks
sub-volumes "Sub-volume" in its listings.  CD A goes into the sub-volume A where you are (the prefix
volume or the path), and is the volume A when there is no such sub-volume.  RMDIR NAME removes an empty
sub-volume; it will not remove a file, a sub-volume that still holds files (DELETE NAME/* first), or one
the shell's path is in (CD .. first).  MAN SHELL.  Emulator: v2.06 (Import/Export into sub-volumes: 2.07).

THE SHELL: COPY, MOVE AND RENAME IN SUB-VOLUMES; RMDIR OF ONE WITH FILES (TCEXTRA, TOOLS, Big_Disk)
--------------------------------------------------------------------------------------------------
COPY, MOVE and RENAME take sub-volumes at either end: COPY X.C A (into the sub-volume A), COPY
#5:/A/B/*.C #9:, MOVE A/X.C A/B/, RENAME A/X.C Y.C.  The copy keeps the kind, date and length, as
before, and a whole sub-volume copies or moves as one file (MOVE #5:WORK #9:).  Refused: a sub-volume
into itself, replacing a sub-volume with a file, and moving or renaming the sub-volume the shell's path
is in.  RMDIR NAME now also removes a sub-volume that holds files: it says how many and asks first (Y).
DELETE leaves sub-volumes alone ("is a sub-volume (RMDIR removes it)"), so DELETE * cannot take one
with everything in it.  MAN SHELL.  Emulator: v2.06.

GROW AND SHRINK; GREP, LC AND WC IN SUB-VOLUMES; KRUNCH OF A SUB-VOLUME (UCSD-C, TCSRC, TCEXTRA, TOOLS,
TOOLSRC, Big_Disk)
-----------------------------------------------------------------------------------------------------
TOOLS:GROW and TOOLS:SHRINK change a sub-volume's size, with one syntax for both: GROW NAME +N (N blocks
more), SHRINK NAME -N (N fewer), or N (that many blocks).  Growing takes the free blocks after the
sub-volume; when they are not free it moves, whole, to a free area that holds it, and when there is no
such area the volume that holds it is krunched first.  Shrinking krunches the sub-volume first when its
files reach past the new end -- only then -- and stops at the blocks its directory and files take.
KRUNCH now takes a sub-volume too (KRUNCH #5:/A).  The wildcards of GREP, LC and WC reach into
sub-volumes (GREP X A/*.C, LC #5:/A/B/, WC A/*.TEXT, LC A for every file in A) and, after a CD into one,
work there.  The library has a new module, TCSRC:SUBVOL.C (svcanon, dirfree, fileson, dirkrunch,
svresize; declared in UCSD-C:DIRS.H).  MAN GROW, MAN SHRINK.  Emulator: v2.06.

CC FINDS SOURCES AND INCLUDES IN SUB-VOLUMES (UCSD-C, TCSRC)
------------------------------------------------------------
CC takes paths into sub-volumes wherever it takes a file name: CC A/X, CC #5:/A/B/X, #include
"A/X.H", /L OUT=A/X,A/Y, @A/MK.  After the shell's CD into a sub-volume, CC looks there first for
sources, #include files, objects and @batch files (then on every disk, as before); and a file included
from a sub-volume finds its "x.h" in that sub-volume first.  NAME.OBJ goes next to its source; NAME.CODE
and the temporary files (TCTEMP.TEXT, TCTEMP.IR) go on the volume that holds the sub-volume, where
X(ecute and the shell can run the program.  Emulator: v2.06.

A \ IS A / IN PATHS (UCSD-C, TCSRC, TCEXTRA, TOOLS, TOOLSRC, Big_Disk)
---------------------------------------------------------------------
Paths into sub-volumes may be written with \ as Windows writes them: COPY TOOLS:\*.CODE \TMP, DIR
#5:\A\B, CD \TMP, GREP X A\*.C, CC #5:\A\PROG.  Before, the shell's COPY took \TMP for a new file
name and made a file called \TMP; now a \ is a / in every file name and path (the library's fopen,
remove and path walk, the shell's commands, GREP's files, LC, WC, KRUNCH, GROW, SHRINK, CC and its
#include names), and a new file name with a \ in it is refused.  A file \TMP made before can be
removed with DELETE ?TMP (Y).  Emulator: v2.06.

THE SHELL'S DELETE TAKES THE ENTRIES IT LISTED (TCEXTRA, Big_Disk)
-----------------------------------------------------------------
DELETE removes the directory entries that matched, as they are, instead of opening a path made from
each name: so DELETE ?TMP (then Y) removes a file named \TMP, which the shell's COPY made before
the change above.  Emulator: v2.06.

PROGRAMS RUN FROM SUB-VOLUMES (UCSD-C, TCSRC, TCEXTRA, TOOLS, Big_Disk)
-----------------------------------------------------------------------
A code file in a sub-volume runs where it is, from the shell: give its path (A/PROG, #5:/A/PROG,
A\PROG), or, after a CD into the sub-volume, just its name -- the shell looks on its path first, then
on every disk.  Nothing is copied: pexec hands the operating system the code file's blocks on the
disk, and the OS loads its segments from there (CC itself runs from a sub-volume).  So CC now puts
NAME.CODE where NAME says again, next to its source in a sub-volume; only its temporary files go to
the volume that holds the sub-volume.  Emulator: v2.06.

X(ECUTE RUNS CODE FILES IN SUB-VOLUMES: BIGGY 1.26, U134.4_OS_SOURCE_v1.13 (new; Big_Disk, TCEXTRA, TOOLS)
-------------------------------------------------------------------------------------------------------
At the Command: prompt, X(ecute takes a path into sub-volumes: #5:A/PROG, #5:/A/B/PROG, A/PROG (on the
prefix volume), with \ as / (#5:\A\PROG) and the usual NAME. for an exact name.  The code file runs where
it is: nothing is copied.  U134.4_OS_SOURCE_v1.13.BLK is v1.12 with SYSSEGS.B.TEXT's EXECUTE handing such
a name to the new SUBEXEC -- FOPEN of its first part (so #5:, * and the prefix work as for any file), the
inner directories read with UNITREAD (each checked as a sub-volume's), and LOADSEGS (PEXEC's) at the code
file's block -- and VERSION.TEXT.  GETCMD's segment is 3882 bytes (was 3118); segment 0, the resident
system, is byte-identical, so programs have the memory they had.  Build: compile #5:SYSTEM to a short name
(#5:OS -- named SYSTEM.PASCAL, the compiler stops with String overflow) and use that code file as
SYSTEM.PASCAL; compiled the same way, v1.12 gives BIGGY 1.23's SYSTEM.PASCAL byte for byte.  Big_Disk.BLK
(BIGGY) revision 1.26: SYSTEM.PASCAL is the OS of v1.13, VERSION.TEXT says so.  Checked with UCSD-C's
tools/xsubvoltest.py (both modes).  Emulator: v2.06.

THE SHELL'S PROMPT IS WHERE YOU ARE; PWD; . AND .. IN PATHS (Big_Disk TCEXTRA TCSRC UCSD-C TOOLS )
---------------------------------------------------------------------------
The shell's prompt is where names without a volume are: BIGGY:> (the prefix volume), or BIGGY:/TMP/SRC>
after a CD into a sub-volume; PWD prints the same.  In every path . is where the path is and .. the
sub-volume that holds it -- in the shell (COPY X.C .., DIR .., CD ../B) and in every program (WC ../B/*.C,
CC ../X), as the library resolves them.  COPY with no destination copies into the current directory
(COPY #9:*).  Emulator: v2.06.

THE LINKER NEEDS LESS MEMORY (Big_Disk, TCEXTRA, TCSRC, UCSD-C, TOOLS)
---------------------------------------------------------------------------
CC's linker keeps no reference list for each procedure any more: it reads the object files again until
nothing more is linked, and then makes its table again with only what is linked, so a library's unused
procedures take no memory while the code is written.  CC linking itself (CC @BUILD) has 8238 words free
at its least (it had 5748); every code file is byte for byte as before.  The library (TCSRC:DIRS.C,
SUBVOL.C) folds small helpers into their callers; UCSD-C:DIRS.H has dirread and dirwrite as macros.
Emulator: v2.06.

VI SAVES FILES IN SUB-VOLUMES (TCSRC, UCSD-C, TOOLS, TOOLSRC)
---------------------------------------------------------------------------
vi's VI.SWAP (the file's size and 25 KB) is now always on the prefix volume (:VI.SWAP).  After a CD
into a sub-volume it was made inside that sub-volume, and in a small one (MKDIR's 100 blocks) the save
found no room: ZZ did not write the file.  A file in a sub-volume is edited with a window 5 KB smaller
(its opens and the save load the library's directory code and a 2 KB directory); in Z80 mode there is
no such room, and vi says so ("no memory in a sub-volume") and leaves the file as it was.  The place
a file was left (its header page) is kept for files in sub-volumes too.  vi's window for other files is
104 bytes smaller (Z80 mode).  Emulator: v2.06.

VI EDITS BIG FILES IN SUB-VOLUMES IN Z80 MODE (Big_Disk, TCEXTRA, TCSRC, UCSD-C, TOOLS, TOOLSRC)
---------------------------------------------------------------------------
vi now edits a file in a sub-volume in Z80 mode too (before: "no memory in a sub-volume").  The path
is followed once, when vi starts and memory is still free; after that the file is loaded and saved by
where it is (its unit, sub-volume and name), its directory read into 2 KB of vi's window (empty when
the file is loaded; for a save the window's bytes are parked in VI.SWAP and brought back).  Only the
library's new small SVAT segment (TCSRC:DIRS.C, 916 bytes) is loaded then, not the path code and a
2 KB directory.  vi's Z80 window: 3842 bytes for a text file on a volume (3876 before), 2728 for one in
a sub-volume.  The library: UCSD-C:DIRS.H has struct svat and __svplace; fopen and fclose (STDIO.C) go
through a place when one is set; closing a sub-volume file that was only read no longer reads its
directory.  The compiler's fmtfix (EXPR.C) is in PARSE now, not a segment of its own (a code file may
have ten segments; CC's free memory is unchanged).  Big_Disk: SYSTEM.SHELL relinked.  Emulator: v2.06.

UCSD-C AND THE TOOLS IN SUB-VOLUMES; TCSRC AND TOOLSRC GONE (UCSD-C, TOOLS, TCEXTRA, TCTESTS,
TCVERIF, TCEXPCT, Big_Disk)
---------------------------------------------------------------------------
UCSD-C is laid out as a tree of sub-volumes (UCSD-C's MKDIR), so the separate source disks are
gone: BLK_format/TCSRC.BLK and TOOLSRC.BLK and their extracted files are removed.
    UCSD-C:   CC.CODE, TCMSGS.TEXT, README.TEXT, FILES.TEXT
              INCLUDE/   the headers (STDIO.H ...)
              LIB/       TCLIB.OBJ
              SRC/       ALL.TEXT; CC/ the compiler and BUILD.TEXT, LIB/ the library and LIBS.TEXT
    TOOLS:    the tools ready to run (VI.CODE ...), MAN.TEXT, README.TEXT, FILES.TEXT
              SRC/       TOOLS.TEXT and a sub-volume of sources for each tool (SRC/VI, SRC/GREP ...)
CC takes <x.h> from UCSD-C:/INCLUDE (and "x.h" last from there), TCLIB.OBJ from UCSD-C:/LIB, and
the names in a batch file in a sub-volume from beside it: CC @UCSD-C:/SRC/ALL (from the shell)
rebuilds the compiler (UCSD-C:CC2.CODE), the library (UCSD-C:/LIB/TCLIB2.OBJ) and every tool,
from anywhere, byte for byte the shipped ones.  Files in sub-volumes named with their volume are
opened by the sub-volume's place, found once and read a directory block at a time, not through
the path code and a 2 KB directory: headers cost the preprocessor less memory than before.
FILES.TEXT lists the sub-volumes' files too (SRC/CC/MAIN.C).  tools/extract_all.py now extracts a
sub-volume as a folder of its files (Files_Extracted_Raw/UCSD-C/SRC/CC/MAIN.C).  vi's VI.SWAP is
the file and 32 KB (was 25 KB).  Big_Disk: SYSTEM.SHELL relinked.  Emulator: v2.06.

AN OBJ SUB-VOLUME FOR THE OBJECTS (UCSD-C, TOOLS)
---------------------------------------------------------------------------
UCSD-C: and TOOLS: each have an OBJ sub-volume beside SRC, empty, for the objects a rebuild makes.
CC's new /O DIR command sends the objects of the commands after it into DIR (and /L, /J look there
first; in a batch file it lasts to the file's end): BUILD.TEXT and LIBS.TEXT start with
/O UCSD-C:/OBJ, TOOLS.TEXT with /O TOOLS:/OBJ, so the source sub-volumes stay clean.  The source
sub-volumes are smaller now (room for edits only).  Emulator: v2.06.

OPTIONS START WITH -; DIR -S AND -N; SHRINK NAME (UCSD-C, TOOLS, TCEXTRA, TCTESTS, TCVERIF, TCEXPCT, Big_Disk)
---------------------------------------------------------------------------
Now that a path may start with /, every option starts with -: CC's -C, -Z, -L, -J and -O (they
were /C, /Z, /L, /J, /O; the batch files BUILD, LIBS, TOOLS, DEMOS and TESTS use the new ones) and
the shell's DIR -E (was /E).  The tools always took - options.  CC's -O lasts until the next -O
(one copy: more memory for the compile).  DIR -S lists the files by size, the largest first,
DIR -N by name (-ES both).  SHRINK NAME without a size leaves the sub-volume no free blocks.
Big_Disk: SYSTEM.SHELL (the new DIR).  Emulator: v2.06.

ALL.TEXT AT THE TOP OF UCSD-C:; WHEREIS LOOKS IN SUB-VOLUMES (UCSD-C, TCEXTRA, Big_Disk)
---------------------------------------------------------------------------
The batch file that rebuilds everything (the compiler, the library and every tool) is
UCSD-C:ALL.TEXT now, next to CC.CODE, where the Filer and DIR UCSD-C: show it (it was
UCSD-C:/SRC/ALL.TEXT, inside a sub-volume).  Run it with CC @UCSD-C:ALL from the shell.  The
shell's WHEREIS looks into every sub-volume too, at any depth: WHEREIS ALL* finds
UCSD-C:ALL.TEXT, WHEREIS STDIO.H finds UCSD-C:/INCLUDE/STDIO.H; with a volume or path given it
searches there and below.  Big_Disk: SYSTEM.SHELL.  Emulator: v2.06.

CC'S PASS LINES IN COLUMNS AGAIN (UCSD-C, Big_Disk)
---------------------------------------------------------------------------
A source in a sub-volume has a long name (UCSD-C:/SRC/CC/COMPILE.C), and CC padded file names
to 18 characters only, so the "(N free)" figures of a long compile no longer lined up.  The
name is padded to 29 now (TOOLS:/SRC/BINDERC/BINDERC.C is 28), with always a blank after it: a
line is about 107 of the emulator's 132 columns.  Emulator: v2.06.

KRUNCH -R (TOOLS, Big_Disk)
---------------------------------------------------------------------------
KRUNCH -r krunches every sub-volume inside the disk or sub-volume named too, at any depth (each
one before the volume that holds it), without asking.  KRUNCH -r * krunches every disk on line
and all their sub-volumes (without -r, * is still the system volume).  The exit status is the
worst of them.  MAN KRUNCH has it.  Emulator: v2.06.

CC'S PASS LINES: BYTES FREE, LINES/S, BYTES/S (UCSD-C, Big_Disk)
---------------------------------------------------------------------------
A compile's line is the source's name, then the least free memory of each pass in bytes (the
word "Preprocessing" is gone; Compiling, Generating code), then the lines a second it compiled
(the source's and its headers', over the three passes):
  UCSD-C:/SRC/CC/MAIN.C   5798 bytes free  Compiling  5018 bytes free  Generating code  8728 bytes free   2000 lines/s
A link ends in its least free bytes and the bytes a second it linked.  The rates come from the
P-System's clock (TIME): turn on the emulator's Options > Host clock; without it they are left
out.  Emulator: v2.06.

SYSTEM.PASCAL IN C (UCSD-C; UCSD-SYSTEM-C)
---------------------------------------------------------------------------
The operating system, SYSTEM.PASCAL (U134.4_OS_SOURCE_v1.13), has been rewritten in C:
https://github.com/Bio-Printer/UCSD-SYSTEM-C.  Its SYSTEM.PASCAL can replace the one on
Big_Disk: segment 0's procedures have the same numbers, the globals are at the same words,
and the segments are the same.  The Filer, Editor, Compiler, Linker, Assembler, Pascal and
UCSD-C programs, the shell, pexec and sub-volumes all run as before.  Their transcripts and
the disks they leave are byte for byte the same.  Segment 0, which stays in memory, is 7,564
bytes (it was 7,756), so programs have 96 more words free.  Big_Disk.BLK keeps the Pascal
one, as the reference.  The repository's Big_Disk_C.zip is Big_Disk with the C one.  CC on
UCSD-C has the new #pragma system that compiles it: a module laid out as SYSTEM.PASCAL, with
lex level 0 procedures, its statics as the outer block's globals, and Pascal-style function
results.  Emulator: any (tested on v2.07).

THE BOOT CHOOSES SYSTEM.C OR SYSTEM.PASCAL: BIGGY 1.27, SYS-C (new; Big_Disk, SYS-C)
---------------------------------------------------------------------------
BIGGY holds both operating systems now: SYSTEM.PASCAL, and SYSTEM.C, the same system written in
C (UCSD-SYSTEM-C).  Its SYSTEM.MICRO has a boot that asks

  Type any key within 2 seconds to boot SYSTEM.PASCAL instead of SYSTEM.C:

and boots SYSTEM.C unless a key is typed (the key is not passed on).  If the one chosen is not on
the boot disk, the other one is booted.  The boot is the interpreter's BOOT (U120 BOOT.TEXT) with
two instructions changed (CALL IOINIT -> CALL CHOOSE, the not-found loop -> JP NOTFND) and 280
bytes of new code in the unused end of the file, at 2A40H.  BLK_format/SYS-C.BLK, the new volume
SYS-C:, holds the OS's C sources (SYSC.C, SEG0.C, SEGS.C, GLOBALS.H; X(ecute UCSD-C:CC, SYS-C:SYSC
makes SYSC.CODE, which equals SYSTEM.C byte for byte), SYSTEM.C, that SYSTEM.MICRO, and
BOOTC.TEXT, the boot's source: the P-System's Z80 Assembler turns it into the same bytes.  There is
also a README.TEXT and a FILES.TEXT.  Its files are in Files_Extracted_*/SYS-C.  Big_Disk.BLK
(BIGGY) revision 1.27: SYSTEM.C, SYSTEM.MICRO and VERSION.TEXT.
Known limit: the Filer's K(runch) asks for a reboot only when it moves SYSTEM.PASCAL, so boot again
after a Filer K(runch) of the boot disk while SYSTEM.C runs.  UCSD-C's KRUNCH is safe.
Emulator: v2.08 for the 2 seconds (its key wait, OUT (2)).  An older one does not wait, and boots
SYSTEM.C.

THE FILER'S K(RUNCH) KNOWS THE RUNNING SYSTEM: BIGGY 1.28, U134.4_OS_SOURCE_v1.14 (new; Big_Disk)
---------------------------------------------------------------------------
The Filer's K(runch) says "Please re-boot", and waits, when it has moved the running operating
system: the system reads its segments from their blocks.  It looked for a file named
SYSTEM.PASCAL on the system disk.  So with SYSTEM.C running, a K(runch) that moved SYSTEM.C went
on, and the system then read its next segment from where the file had been.  Now it finds the
running system by its segment 0's unit and block (SYSCOM^.SEGTABLE[0]), whatever its name:
SYSTEM.C or SYSTEM.PASCAL, whichever was booted.  U134.4_OS_SOURCE_v1.14.BLK is v1.13 with that in
FILER.E.TEXT (8 lines; every other line as it was) and VERSION.TEXT.  Build: with the prefix on the
volume, compile II.0.FILER to get SYSTEM.FILER.  Compiled the same way, v1.13 gives BIGGY 1.27's
SYSTEM.FILER byte for byte.  Big_Disk.BLK (BIGGY) revision 1.28: SYSTEM.FILER is v1.14's, and
VERSION.TEXT says so.  The disk's free areas are as they were (CC's temporary files need the second
largest while a pipe holds the largest).  Checked with UCSD-SYSTEM-C's tools/filertest.py and
UCSD-C's quicktest in both modes.  Emulator: any (v2.08 for the 2 seconds at the boot).

NO SCRATCH WORD IN A FRAME: EVERY UCSD-C PROGRAM HAS A WORD MORE PER CALL (UCSD-C, TOOLS, TCEXTRA, TCTESTS, TCVERIF, Big_Disk)
---------------------------------------------------------------------------
CC dropped a value that is not used (an expression statement's: a call's result, x++) by storing it
into a scratch word, which every function's frame had for nothing else.  Now it drops it with FJP 0:
that takes the word off the stack and goes to the next instruction either way.  It is as many bytes
as the store, and the frame has no such word, so each active call of every UCSD-C function uses one
word less.  The operating system in C (SYSTEM.C) was already compiled this way.  A total rebuild
started from the shell (cc @ucsd-c:all) has 68 words more at its least (1476, was 1408), and CC
compiling the shell 106 bytes more.  Rebuilt with it: CC.CODE and the library (UCSD-C), every tool
(TOOLS), the demos and tests (TCEXTRA, TCTESTS, TCVERIF), and BIGGY's SYSTEM.SHELL.  Emulator: any.

UCSD-C:ALL BUILDS SYSTEM.C TOO (UCSD-C, TOOLS, TCEXTRA, TCTESTS, SYS-C, Big_Disk)
---------------------------------------------------------------------------
CC @UCSD-C:ALL rebuilds the compiler, the library and every tool, and now the operating system in
C as well.  Its last line is @SYS-C:BUILD, and SYS-C:BUILD.TEXT (new) compiles SYSC.C (SYSC.OBJ goes
onto SYS-C:) and links SYS-C:SYSTEM.C, the same as BIGGY's byte for byte.  SYS-C: must be on line,
as TOOLS: must; CC @SYS-C:BUILD builds the system alone.  For it, CC's -L OUT.= (and -J LIB.=), with a
dot at the end, makes the name exactly, as the Filer's NAME. does: -L SYS-C:SYSTEM.C.=SYSC.  And the
library opens a .C or .H file named with "b" (binary) as plain bytes, not as a C source text file,
so the linker writes a real code file under that name.  SYS-C:SYSTEM.C as CC writes it is a data
file in the directory (its name does not end in .CODE); the boot finds it by its name.  Rebuilt:
UCSD-C (CC, the library, ALL.TEXT), TOOLS, TCEXTRA, TCTESTS, BIGGY's SYSTEM.SHELL, SYS-C.  Checked
with UCSD-C's alltest.py (ALL on the P-System: CC, the library, the tools and SYSTEM.C each
identical to the shipped one).  Emulator: any.

GLOBALS.TEXT ON THE BASIC SOURCE DISK (U130.1_BASIC_SOURCE)
---------------------------------------------------------------------------
BASICIO.TEXT, the BASIC compiler's run-time unit, begins with (*$I GLOBALS.TEXT*), the operating
system's globals, but the file was not on its disk, so BASICIO could not be compiled from it.
U130.1_BASIC_SOURCE.BLK now has GLOBALS.TEXT: a copy, byte for byte and with its date, of the
one on U134.4_OS_SOURCE (the same file is on U136.3_LONG_INTEGER_SOURCE and
U132B.2_PASCAL_LINKER_SOURCE).  Nothing else on the disk changed.  With the prefix on the disk,
compiling BASICIO with BIGGY's SYSTEM.COMPILER gives the same code file as before, when the file
was brought from the OS disk.  (BASICIO.CODE on the disk is an older build, for II.1, and differs.)
Its files are in Files_Extracted_*/U130.1_BASIC_SOURCE.  Emulator: any.

THE PASCAL COMPILER IN C: PASCAL-C.BLK (new; volume PASCALC:)
---------------------------------------------------------------------------
BLK_format/PASCAL-C.BLK, the new volume PASCALC: (a volume's name has at most 7 characters),
holds PC, the UCSD Pascal II.0 compiler written in C (UCSD-C): a translation, routine by routine,
of U132.A_PASCAL_COMPILER_SOURCE_v1.08, the source of BIGGY's SYSTEM.COMPILER.  Its code files are
the Pascal compiler's: compiled with PC, the compiler's own source (COMPILER.TEXT on U132.A), the
operating system and the Filer (U134.4_OS_SOURCE_v1.14), L2, the linker, BASIC and BASICIO,
PASCALIO, the U138.3 utilities and the emulator's test programs each give the same code file as
with SYSTEM.COMPILER (apart from bytes the Pascal compiler never sets, which hold whatever was in
memory).  From the shell: PC NAME compiles NAME.TEXT to NAME.CODE (PC NAME CODE: to CODE.CODE).
The volume has PC.CODE, its sources (COMPGLBL.H, PCIO.H and the .C modules), BUILD.TEXT -- CC
@PASCALC:BUILD, UCSD-C: on line, compiles them and links PASCALC:PC.CODE again, the same byte for
byte -- README.TEXT and FILES.TEXT.  PC is not yet SYSTEM.COMPILER: C(ompile at the Command: prompt
runs the Pascal one.  Its files are in Files_Extracted_*/PASCAL-C.  Checked in P-Code and Z80
mode: the 25 programs, and the build.  Source and tests: UCSD-Pascal-compiler-written-in-C.
Emulator: any.

SHORT GLOBAL OPERANDS: UCSD-C'S LINKER MAKES EVERY PROGRAM SMALLER; ALL BUILDS PC TOO (UCSD-C, TOOLS, TCEXTRA, TCTESTS, TCVERIF, Big_Disk, PASCAL-C)
---------------------------------------------------------------------------
CC writes the operand of every global load, store and address (LDO, SRO, LAO) in the 2-byte form,
because only the linker knows where each variable is.  The linker now makes it 1 byte where the
address is below word 128 (and an LDO of words 1..16 an SLDO, 1 byte for 3), drops the NOP of a
call within the segment (CGP p NOP), and writes each procedure again with its jumps, case tables,
long-jump table and word alignment moved to match.  To put as many uses as it can below word 128,
it lays out first the variables and module statics with the most uses for their size.  The Pascal
compiler in C (PC.CODE) is 3.3 KB smaller (BODYPART 1150 bytes, the resident segment 760), and so
compiles the compiler's own source from the shell with 3777 words to spare (was 2822).  CC.CODE is
1.9 KB smaller.  CC @UCSD-C:ALL now also rebuilds the Pascal compiler in C: its last line is
@PASCALC:BUILD (PASCALC: on line; CC's temporary files for BODYPART.C need more than 400 free
blocks on the prefix volume).  Its BODYPART.C is now the least of a total rebuild from the shell
(cc @ucsd-c:all): 755 words to spare; without it the least is 1528 words (was 1476).
Rebuilt: UCSD-C (CC, ALL.TEXT, the linker's source), every tool (TOOLS), the demos and tests
(TCEXTRA, TCTESTS, TCVERIF), BIGGY's SYSTEM.SHELL, and PASCAL-C (PC.CODE, README.TEXT).  SYSTEM.C
(#pragma system) is linked as before.  Checked with UCSD-C's tests (runtests, quicktest and
shellalltest in both modes; selfcompile, voltest, vitest --build, alltest, ostest) and the Pascal
compiler's 25 programs and its build on the P-System in both modes.  Emulator: any.

THE PASCAL COMPILER IN C HAS DOUBLE (PASCAL-C)
---------------------------------------------------------------------------
PC, the Pascal compiler in C on PASCALC:, has a type the Pascal compiler does not: DOUBLE, 8-byte
IEEE floating point (16 significant digits, exponents to 308), done by the emulator's CSPs
100..137.  1.5D0 is a DOUBLE constant (a D for the E); a REAL constant (0.1) is made a DOUBLE from
its digits where it meets one, so it is exact.  INTEGER and REAL become DOUBLE by themselves;
SNGL(D) (new) is D as a REAL, TRUNC and ROUND give an INTEGER.  + - * /, the sign, the comparisons,
ABS SQR SQRT SIN COS ATAN LN EXP LOG, function results, parameters, arrays and records work as for
a REAL; WRITE(D:W:F) writes F decimals, WRITE(D) 16 significant digits (3.141592653589793e+00), and
READ(D) reads a number as READ of a REAL does.  WRITE and READ are made in place, so a program
needs nothing from SYSTEM.LIBRARY for them.  Programs without DOUBLE compile as before, byte for
byte.  New on the volume: PI.TEXT (UCSD-C's PI.C in Pascal: it prints the same, byte for byte),
DOUBLES.TEXT and READTEST.TEXT, the test programs (PC PI, then PI).  The compiler's own source
compiles from the shell with 3434 words to spare (3777 before).  Its files are in
Files_Extracted_*/PASCAL-C.  Checked in P-Code and Z80 mode: the 25 programs (identical code
files), the build (CC @PASCALC:BUILD), and the three DOUBLE programs (compiled on the P-System the
same as on the host; their output).  Emulator: 1.93 or later for DOUBLE in Z80 mode (its
coprocessor runs the CSPs 100..137); any for the rest.

PASCALC: IN SUB-VOLUMES, AS UCSD-C: IS; PC TAKES PATHS (PASCAL-C, UCSD-C)
---------------------------------------------------------------------------
PASCAL-C.BLK (volume PASCALC:) is laid out as UCSD-C: is: PC.CODE, README.TEXT and FILES.TEXT at
the top, and the sub-volumes SRC (the compiler's C sources and BUILD.TEXT), OBJ (empty: the
objects a rebuild makes), DEMOS (PI.TEXT) and TESTS (DOUBLES.TEXT, READTEST.TEXT).  PC takes paths
into sub-volumes as every UCSD-C program does: PC PASCALC:/DEMOS/PI compiles DEMOS/PI.TEXT to
DEMOS/PI.CODE, and PASCALC:/DEMOS/PI runs it there; after the shell's CD PASCALC:/TESTS, PC
READTEST and READTEST do the same with the names alone (include files and units are found that
way too, else as before).  The rebuild is CC @PASCALC:/SRC/BUILD (its objects into PASCALC:/OBJ),
and UCSD-C:ALL.TEXT's last line is that now.  PC needs more memory for the paths (the C library's
string functions are resident): the compiler's own source compiles from the shell with 3146 words
to spare (3434 before).  Its files are in Files_Extracted_*/PASCAL-C, a sub-volume's in a folder.
Checked in P-Code and Z80 mode: the 25 programs, the build from PASCALC:/SRC, the DOUBLE programs,
the volume from the shell (UCSD-Pascal-compiler-written-in-C's tools/voltest.py), and
UCSD-C's alltest and shellalltest (cc @ucsd-c:all).  Emulator: any (1.93 or later for DOUBLE
in Z80 mode).

CC SAYS WHEN A FILE DOES NOT FIT; PATHS COST LESS MEMORY; VI'S O ON LINE 1 (UCSD-C, TOOLS, TCEXTRA, TCTESTS, TCVERIF, Big_Disk, PASCAL-C)
---------------------------------------------------------------------------
When a file CC writes does not fit on its disk (the preprocessor's TCTEMP.TEXT, an object, the
code file, the joined library of LIBS), CC now says so -- message 118, "cannot write all of it: no
room left on its disk (or a disk error); it is not kept", with the file's name -- removes the
short file and stops; before, it could leave a truncated code file that looked whole.  The C
library's sub-volume path code no longer calls the resident string functions, so a program that
takes paths does not bring them into memory, and the Pascal compiler in C (PC.CODE) does its
block reads and writes in sub-volumes through the library instead of its own copy: the compiler's
own source compiles from the shell with 3337 words to spare (3146 before).  PC's DOUBLE code
generation is its own source file, DOUBLE.C, in PASCALC:/SRC.  CC keeps one copy of each file name
instead of one per #include: the least free memory of a total rebuild from the shell (cc
@ucsd-c:all) is 371 words (303 before).  vi: O on the first line of a file opened the new line
below it, not above, when the byte just before vi's text happened to be a newline (seen in Z80
mode).  Rebuilt: UCSD-C (CC, the library, their sources), every tool (TOOLS), the demos and tests
(TCEXTRA, TCTESTS, TCVERIF), BIGGY's SYSTEM.SHELL, and PASCAL-C (PC.CODE, SRC).  Checked with
UCSD-C's tests in both modes (runtests, quicktest, greptest, subvoltest, visubvoltest,
growtest, krunchtest, the new fulltest, vitest, vipostest, viswaptest, shellalltest; native also
selfcompile, pexectest, voltest, ccsubvoltest, findtest, ostest, alltest and the other vi tests)
and the Pascal compiler's tests in both modes.  Emulator: any (1.93 or later for DOUBLE in Z80
mode).

GROW AND SHRINK OF A VOLUME; GROW GROWS WHAT HOLDS A SUB-VOLUME; VI'S SMALLEST WINDOW (UCSD-C, TOOLS, TCEXTRA, Big_Disk)
---------------------------------------------------------------------------
GROW and SHRINK (TOOLS:) work on a volume as well as a sub-volume: GROW #5: +1000 makes the
volume on unit 5 1000 blocks bigger, SHRINK #5: as small as its files (krunched first if it
must be), and the disk image on the PC grows or is cut with it (the emulator's new CSP 139,
UNITSIZE: version 2.09).  GROW of a sub-volume that finds no room -- not after it, in no free
area, nor after krunching what holds it -- now grows what holds it first, by what it lacks,
and that in turn what holds it, up to the volume and its image; each step is shown with its
full name (no room for WORK:/P/R: WORK:/P grows first, by 20 blocks).  vi's smallest window
(2 KB: a big file in a sub-volume with little memory) now scrolls as a whole one does: before,
a ^F could stop at the window's end and a ^B some lines short.  Rebuilt: UCSD-C (the library,
its source), TOOLS (GROW, SHRINK, VI and the tools that use the library's path code, MAN.TEXT),
TCEXTRA, and BIGGY's SYSTEM.SHELL.  Checked with UCSD-C's tests in both modes (quicktest,
runtests, growtest, krunchtest, subvoltest, visubvoltest, vitest, vipostest, viswaptest;
native also selfcompile, pexectest, voltest, vitest --build, viaddrtest, viscrolltest,
viscreentest, vipagetest, mantest).  Emulator: 2.09 or later for GROW and SHRINK of a volume,
and for a GROW that has to grow the volume; any for the rest.

BASIC.BLK: BC, A BASIC COMPILER WRITTEN IN BASIC (NEW DISK, VOLUME BASIC:)
---------------------------------------------------------------------------
A new disk, volume BASIC: (4000 blocks), from https://github.com/Bio-Printer/UCSD-BASIC.  BC
compiles a modern, QuickBASIC-like BASIC (SUB and FUNCTION, optional line numbers and labels,
16-bit INTEGERs, SINGLE, DOUBLE and STRING, multi-dimensional arrays from 0,
separate modules linked with a library) into II.0 code files, and compiles itself on the
P-System.  On it: BC.CODE (the compiler), BASLIB.OBJ (its run-time library), README.TEXT,
LANGUAGE.TEXT (the language reference) and DESIGN.TEXT (how it works), the compiler's sources
(BC*.TEXT) and the library's (RT*.TEXT), BUILD.TEXT (BASIC:BC @BASIC:BUILD rebuilds the compiler
as BASIC:BC2.CODE) and LIBS.TEXT (the library as BASIC:BASLIB2.OBJ), the example programs
(ARITH.TEXT, ARRAYS.TEXT ... the compiler's tests) and CATALOG.TEXT.  Usage: X(ecute
BASIC:BC with the source's name, or from UCSD-C's shell BASIC:BC -Q BASIC:PROCS; the program
made is BASIC:PROCS.CODE.  Checked: the 11 tests (runtests), BC and BASLIB rebuilt on the
P-System byte for byte the host build's (selfcompile), and the volume itself (voltest: BUILD
and LIBS on the disk, BC2 identical but for its segment name, BASLIB2 identical, an example
run) under both SYSTEM.PASCAL and BIGGY's SYSTEM.C.  Emulator: BC needs the Harvard layout
(VERIFY_HARVARD=1) for its memory; the programs it makes run in either layout.

BASIC: IN SUB-VOLUMES SRC, LIB, DEMO, TEST; BC'S FILES IN SUB-VOLUMES (BASIC)
---------------------------------------------------------------------------
BASIC.BLK is laid out in sub-volumes, as UCSD-C: is: at the top BC.CODE, README.TEXT,
LANGUAGE.TEXT, DESIGN.TEXT, ALL.TEXT (@BASIC:ALL runs the four batch files below) and FILES.TEXT
(every file, the sub-volumes' too); SRC/ the compiler's sources with BUILD.TEXT (@BASIC:/SRC/BUILD
rebuilds the compiler as BASIC:BC2.CODE); LIB/ BASLIB.OBJ and its sources with LIBS.TEXT
(@BASIC:/LIB/LIBS: BASIC:/LIB/BASLIB2.OBJ); DEMO/ new example programs (HELLO, PRIMES, HANOI,
MANDEL, GUESS, and STATS + STATLIB, a program of two modules) with DEMOS.TEXT; TEST/ the
compiler's tests with TESTS.TEXT and EXPECT/ (what each prints).  BC's run-time library opens,
writes and deletes files in sub-volumes by their paths (VOL:/A/B/NAME, VOL:A/NAME, /A/NAME), two
at once in one sub-volume; BC puts an object, listing and code file beside its source and takes
#INCLUDE files from the source's sub-volume first.  Fixed: printing numbers to a file in a loop
could run out of string space.  Checked with UCSD-BASIC's tests (runtests, 12, the new subvol
among them), selfcompile (IDENTICAL), and voltest under SYSTEM.C and SYSTEM.PASCAL: @BASIC:ALL
on the volume rebuilds BC2.CODE and BASLIB2.OBJ byte for byte the host's, compiles every demo and
test into its sub-volume, and X(ecute BASIC:/DEMO/STATS and BASIC:/TEST/PROCS run; UCSD-C's
shell compiles and runs BASIC:/DEMO/HELLO and lists BASIC:/DEMO.  Emulator: BC needs the Harvard
layout (VERIFY_HARVARD=1); the programs it makes run in either layout.

BASIC: A NEW DEMO, PI (BASIC)
---------------------------------------------------------------------------
BASIC:/DEMO/PI.TEXT is UCSD-C's PI.C (TCEXTRA:) in BASIC: Archimedes' method with DOUBLEs,
polygons of 6, 12, 24 ... sides inside and around a circle until both bounds agree with pi to 15
significant digits.  BASIC has no PRINT USING, so the bounds are written by a function of the
program's own (whole-number DOUBLE arithmetic, as PASCAL-C:/DEMOS/PI.TEXT does it), to 15
decimals; every row matches PI.C's to that many decimals.  DEMOS.TEXT compiles it.  Checked with
UCSD-BASIC's voltest under SYSTEM.C and SYSTEM.PASCAL (@BASIC:ALL, then X(ecute BASIC:/DEMO/PI,
STATS and TEST/PROCS from the sub-volumes).  Emulator: BC needs the Harvard layout; PI, like any
program with DOUBLEs, needs the emulator's CSP 100..137.

A NEW NAME.BAS IS A TEXT FILE: BIGGY 1.29, U134.4_OS_SOURCE_v1.15 (new; Big_Disk, SYS-C, BASIC)
---------------------------------------------------------------------------
SCANTITLE gives a new file its kind by the end of its name: .TEXT and .BACK text, .CODE code, and
so on; any other name a data file.  Revision 1.15 of the OS source adds .BAS, the BASIC sources of
UCSD-BASIC's BC: a file the Editor, the Filer or a program makes under such a name is now a text
file, as one named .TEXT is.  (An old file was always read by its kind, whatever its name.)  The
Editor adds .TEXT to a name unless it ends with a dot: E(dit PI.BAS.  U134.4_OS_SOURCE_v1.15.BLK is
v1.14 with that in SYSTEM.A.TEXT (3 lines; every other line as it was) and VERSION.TEXT.  Build:
with the prefix on the volume, compile SYSTEM to a short name (OS: named SYSTEM.PASCAL the
compiler stops with String overflow); that code file is SYSTEM.PASCAL.  Compiled the same way,
v1.14 gives BIGGY 1.28's SYSTEM.PASCAL but for the bytes the compiler never sets (a block's end
after a segment's code, a case table's pad byte: 0xE5 in BIGGY's).  SYSTEM.C (UCSD-SYSTEM-C,
SYS-C:SEG0.C) does the same.  Segment 0: SYSTEM.PASCAL 7794 bytes (was 7756), SYSTEM.C 7620 (7564);
a program has 19 and 28 words less (in the Harvard layout 3 and 0).  Big_Disk.BLK (BIGGY) revision
1.29: SYSTEM.PASCAL, SYSTEM.C and VERSION.TEXT, each in its old place.  SYS-C.BLK: SEG0.C,
SYSTEM.C, README.TEXT.  BASIC.BLK: the sources are NAME.BAS (text files); BC compiles NAME.BAS,
finds a name on UCSD-C's shell's path (after CD BASIC:/DEMO, BC PI), and says that it needs the
emulator's Harvard layout instead of failing in the others.  Checked with UCSD-SYSTEM-C's systest
(every scenario, a new one for .BAS, in the standard, Reclaim and Harvard layouts and Z80 mode:
the Pascal and the C system give the same transcripts and disks) and psbuild (IDENTICAL),
UCSD-C's quicktest (both systems; SYSTEM.C also in Z80 mode), pexectest, xsubvoltest,
keytest, subvoltest, greptest and ccsubvoltest, and UCSD-BASIC's runtests, selfcompile and voltest
under both systems.  Note: UCSD-SYSTEM-C's systest and suite had compared BIGGY's own SYSTEM.C
with itself since BIGGY 1.27 (its boot prefers SYSTEM.C to the SYSTEM.PASCAL under test); fixed.
Emulator: any (v2.08 for the 2 seconds at the boot).

UCSD-C'S TOOLS TAKE NAME.BAS AS A TEXT FILE: BIGGY 1.30 (UCSD-C, TOOLS, TCEXTRA, TCTESTS, Big_Disk, BASIC)
---------------------------------------------------------------------------
UCSD-C's library opened a file as a UCSD text file only by its name (.TEXT, .C, .H), so the
BASIC sources of BASIC: (NAME.BAS, text files) came out of the shell's TYPE as raw bytes -- the
header and the blank-compression codes, a ( before a line indented 8 -- and vi said "cannot be
loaded".  stdio's __istext takes NAME.BAS too, and a new NAME.BAS in a sub-volume is entered as a
text file (dirs.c svkind), as BIGGY 1.29's systems do on a volume.  So TYPE, vi, cat, grep, wc,
less, diff, sed and the others read and write NAME.BAS as text; MAN.TEXT says so.  Rebuilt with
the library: UCSD-C (CC, TCLIB.OBJ, the sources), every tool (TOOLS), the demos and the shell
(TCEXTRA), the tests (TCTESTS), and BIGGY's SYSTEM.SHELL: Big_Disk.BLK (BIGGY) revision 1.30,
VERSION.TEXT.  BASIC.BLK: the manuals say so.  Checked with UCSD-C's runtests, quicktest,
vitest, subvoltest and visubvoltest in both modes, and selfcompile, greptest, pexectest,
mantest, cattest and wctest; on BASIC:/DEMO from the shell: TYPE HELLO.BAS, GREP -n and WC of
PI.BAS, vi of HELLO.BAS (an edit saved and TYPEd again); UCSD-BASIC's voltest.  Emulator: any.

BC -S (A LISTING) WORKS ON THE P-SYSTEM (BASIC)
---------------------------------------------------------------------------
BC -S NAME, a compile with a listing (each BASIC statement with the P-code made for it, in
NAME.LST.TEXT), stopped the P-System: *STK OFLOW*, System re-initialized.  In the emulator's
Harvard layout the code segments are stacked in a 64K code space of their own, and the
operating system's segment 0, BC's resident part, its code generator (GEN) and the listing's
disassembler (LIST) were more than it holds.  The code generator now writes each procedure's code
to a temporary file, and LIST runs after it, with GEN gone; the listing is the same, byte for byte,
as the host build's.  Before that, -S failed with File not found: the object file took the
disk's largest free area, the listing found no room; the two are opened with [*] now (half the
largest area), and BC's run-time library takes such a size, [n] or [*], off a name for every
program.  BC's temporary files are on the prefix volume.  An error while a file is closed no
longer loops until the stack overflows.  BASIC.BLK rebuilt (BC.CODE, LIB/BASLIB.OBJ, the sources,
the manuals).  Checked with UCSD-BASIC's runtests, selfcompile and voltest (it now compiles
BASIC:/DEMO/PI with -S and compares the listing) under SYSTEM.C and SYSTEM.PASCAL, and from the
shell: CD BASIC:/DEMO, BC -S PI, BC -S MANDEL.  Emulator: any with the Harvard layout (BC needs it).

LISTINGS AS NAME.LST: VI AND TYPE TAKE FILES OF CR LINES; BIGGY 1.31 (TOOLS, TCEXTRA, Big_Disk, BASIC)
---------------------------------------------------------------------------
UCSD-BASIC's BC -S writes its listing to NAME.LST (was NAME.LST.TEXT): a data file of lines that
end in CR, its last block filled out with NULs, not a UCSD text file.  vi (TOOLS:) edits such a
file -- its CRs are its line ends, and it is written back with CRs -- now also when it has no
VI.SWAP and holds the whole file in memory; and it refuses a binary file, one with a NUL before
the NULs that fill out its last block (a code file, an object): "not a file of lines (a binary
file)".  vi without room for VI.SWAP on the prefix volume now works without it (it loaded the
file only in part and could not save it).  The shell's TYPE shows a file of CR lines too, and
says "not a text file" for a binary one before showing any of it.  Rebuilt: TOOLS (VI.CODE,
MAN.TEXT, SRC/VI), TCEXTRA (SHELL), Big_Disk.BLK (BIGGY) revision 1.31 (SYSTEM.SHELL,
VERSION.TEXT), BASIC.BLK (BC.CODE, its sources, the manuals).  Checked with UCSD-C's new
vicrtest (both modes), vitest, vipostest, viswaptest and visubvoltest (both modes), vipagetest,
viscreentest, viaddrtest, viscrolltest, pexectest, quicktest, mantest and redirtest, and
UCSD-BASIC's runtests, selfcompile and voltest (DEMO/PI.LST as the host's listing) under
SYSTEM.C and SYSTEM.PASCAL.  Emulator: any (BC needs the Harvard layout).

CHAIN IN BC'S BASIC (BASIC)
---------------------------------------------------------------------------
BC's BASIC has a CHAIN statement: CHAIN "[VOL:]PROGRAM [options]", or CHAIN A$ with the line in a
string.  The program ends (its files closed) and PROGRAM runs in its place with the options as its
COMMAND$; nothing of the first one stays in memory.  PROGRAM is found as X(ecute finds it (VOL:,
the prefix volume, a path into sub-volumes, the shell's path after a CD).  It is UCSD-C's pexec
protocol of BIGGY's GETCMD, without the way back: when the program chained to ends, the Command:
prompt comes, or the shell with the last program's exit status when the shell started the first
one.  It needs BIGGY's systems (SYSTEM.PASCAL 1.10 or later, SYSTEM.C).  BASIC.BLK rebuilt
(BC.CODE, LIB/BASLIB.OBJ with the new module RTCHAIN, the sources, the manuals).  Checked with
UCSD-BASIC's runtests (a new test: three programs chained, the errors), the new chaintest (from
the shell, also in a sub-volume after a CD; under SYSTEM.C and SYSTEM.PASCAL), selfcompile and
voltest under both systems.  Emulator: any (BC needs the Harvard layout).

BC AS FIVE CHAINED PROGRAMS (BASIC)
---------------------------------------------------------------------------
BC, the BASIC compiler, is now five programs that run one at a time and CHAIN to one another
through a job file (:BCTEMP.JOB). They are BC.CODE (the driver: the commands and batch files),
BCLEX.CODE (pass 1), BCGEN.CODE (passes 2 and 3), BCLIST.CODE (the -S listing) and BCLINK.CODE
(-L and -J). Each has only its own code and data in memory. The least free memory during a
compile is now about 12,400 words; before, with one program, it was about 5,900. The
commands and the results are the same as before. BC.CODE has to be on the same volume as the
other four. SRC/BUILD.TEXT rebuilds all five as BASIC:BC2.CODE ... BCLINK2.CODE. BASIC.BLK
rebuilt (the five code files, the sources with the new modules BCUTIL, BCTOK and BCKW, the
manuals). Checked with UCSD-BASIC's runtests, chaintest, selfcompile (BASLIB and all five
programs identical to the host build) and voltest under SYSTEM.C and SYSTEM.PASCAL, and from
the shell (CD BASIC:/DEMO, BC -S PI). Emulator: any with the Harvard layout (BC needs it).

BATCH FILES IN THE SHELL; BIGGY 1.32; BASIC:INSTALL.TEXT (Big_Disk, TCEXTRA, TOOLS, BASIC)
---------------------------------------------------------------------------
The UCSD-C shell (UCSD-C's examples/shell.c, SYSTEM.SHELL on BIGGY:) runs batch files:
@FILE runs the lines of FILE (FILE.TEXT when the name has no '.') one after the other as
commands, each shown after the prompt. Empty lines and lines that start with ' are comments.
A line @OTHER runs OTHER's lines there (4 deep at most). A batch file goes on after a program
it runs: while the program runs, the shell keeps its place in #4:SYSTEM.BATCH. A program that
ends with an exit status other than 0 stops the batch file. MOVE within one directory now
replaces a file of the new name, as COPY does; RENAME still refuses to. BASIC: has
INSTALL.TEXT: after @BASIC:/SRC/BUILD, @BASIC:INSTALL in the shell moves BC2.CODE ...
BCLINK2.CODE onto BC.CODE ... BCLINK.CODE. Each old file goes and the new one takes its name;
when a new one is missing, the old one stays. Rebuilt: Big_Disk.BLK (BIGGY 1.32:
SYSTEM.SHELL, VERSION.TEXT), TCEXTRA (SHELL), TOOLS (MAN.TEXT), BASIC.BLK (INSTALL.TEXT, the
manuals). Checked with UCSD-C's new batchtest (both modes), redirtest, pexectest, quicktest
and mantest, and UCSD-BASIC's runtests, chaintest and voltest under SYSTEM.C and
SYSTEM.PASCAL (voltest now runs @BASIC:INSTALL after BUILD, then compiles and runs
DEMO/HELLO with the installed compiler). Emulator: any (BC needs the Harvard layout).

BC OUTSIDE THE HARVARD LAYOUT (BASIC)
---------------------------------------------------------------------------
BC, the BASIC compiler, no longer needs the emulator's Harvard layout for programs the size of
the demos: in Z80 mode and in P-Code mode without the Harvard layout it compiles, links and
runs DEMO/PI (and HELLO, PRIMES, HANOI, MANDEL). The least memory left during PI's compile is
1361 words in Z80 mode and 5276 without the Harvard layout. Compiling BC itself still needs the
Harvard layout. What changed:
  - The linker keeps only the procedures a program calls, not whole modules. Every program
    gets smaller: PI's code file has 7K of the library's 13K, and BC's own programs are 5 to
    6K smaller.
  - The library's new segment RTSELDOM holds what a program does seldom: OPEN, sub-volumes,
    CHAIN, reading the command line. BC's job-file code joins it.
  - BCGEN's code generator is six segments, so that no call chain holds more than three.
    The keyword names, used only in error messages, are a segment of their own.
  - BCGEN's and BCLINK's tables start small and double when full.
BC no longer checks for the Harvard layout; when a program is too large it says Run-time
error 7 (or the emulator *STK OFLOW*). BASIC.BLK rebuilt (the five code files, LIB/BASLIB.OBJ,
the sources, the manuals). Checked with UCSD-BASIC's runtests, selfcompile (BASLIB and the five
programs identical to the host build), chaintest and voltest under SYSTEM.C and SYSTEM.PASCAL,
and the new smalltest (PI in Z80 mode and P-Code mode without the Harvard layout).
Emulator: any.

BC'S TABLES GROW BY 100 ENTRIES (BASIC)
---------------------------------------------------------------------------
BCGEN's tables (the symbols and the code tables) now grow by 100 entries when they are full,
not to twice their size. BCLINK's tables still double: in steps of 100, linking BCGEN on the
P-System ran out of memory. BASIC.BLK rebuilt (BCGEN.CODE, BCLINK.CODE, the sources, DESIGN.TEXT).
Checked with UCSD-BASIC's runtests, selfcompile (all six identical), smalltest (PI in Z80 mode
and without the Harvard layout), chaintest and voltest under SYSTEM.C and SYSTEM.PASCAL.
Emulator: any.

BC'S TOKEN FILE HAS A HEADER (BASIC)
---------------------------------------------------------------------------
BCLEX, BC's first pass, now leaves room at the start of its token file and fills it in at
the end of the pass. It records what it counted in the source: the names at the module's
level and the most names in one procedure, the parameters, the CONSTs, the largest
procedure's size and its control statements, and the longest statement. BCGEN sizes its
tables from these counts instead of guessing. The symbol, parameter and constant tables are
always large enough. The code tables are estimates and still grow by 100 entries when one is
too small; of all BC's sources, the library, the demos and the tests, only one test needs
that, once. BC -M shows the sizes, the most used and how often a table grew. BASIC.BLK rebuilt
(the five code files, the sources, DESIGN.TEXT). Checked with UCSD-BASIC's runtests, selfcompile
(all six identical), smalltest (PI in Z80 mode and without the Harvard layout), chaintest and
voltest under SYSTEM.C and SYSTEM.PASCAL. Emulator: any.

BCERR: BC'S ERROR MESSAGES IN A PROGRAM OF THEIR OWN (BASIC)
---------------------------------------------------------------------------
BC, the BASIC compiler, is now six programs: the new BCERR.CODE says a compile's errors. The
first pass (BCLEX) and the code generator (BCGEN) keep each error as a number, with a name,
a number or a token where the message needs one. When the compile step ends with errors,
they write them to a temporary file and chain to BCERR. BCERR holds all 117 message texts
and the keyword names, prints the errors exactly as before ("FILE line N: message" and the
line, then "N error(s)"), and chains back to BC with the failure. The message texts no longer
take memory while BCGEN works: BCGEN.CODE is 6K smaller, and compiling DEMO/PI in Z80 mode
BCGEN now has 2183 words left (it had 1013). BCERR.CODE has to be on the volume with the
other five; SRC/BUILD.TEXT and INSTALL.TEXT include it. BASIC.BLK rebuilt (the six code files,
the sources with the new BCERR.BAS, the manuals). Checked with UCSD-BASIC's runtests, the new
errtest (five sources full of mistakes give the same messages as before, on the host and on
the P-System), selfcompile (BASLIB and the six programs identical to the host build),
smalltest (PI in Z80 mode and without the Harvard layout), chaintest and voltest under
SYSTEM.C and SYSTEM.PASCAL. Emulator: any.

CHR$(13) ON THE CONSOLE (BASIC)
---------------------------------------------------------------------------
In BC's BASIC, PRINT n; CHR$(13); went down a line each time instead of going back to the
start of the line: the library wrote the console with UNITWRITE's control word 0, and the
console adds a line feed after every CR then. The library now sets the control word's
CRLFBIT (8), and ends a PRINT line itself with CR and LF. CHR$(13) is a CR alone, so a count
can be shown on one line, and CHR$(10) is a LF alone. BASIC.BLK rebuilt (LIB/BASLIB.OBJ, the
compiler's six code files, the sources, the manuals). Checked with UCSD-BASIC's new crtest
(the console's bytes), runtests, errtest, selfcompile (all seven identical), smalltest,
chaintest and voltest under SYSTEM.C and SYSTEM.PASCAL. Emulator: any.

IMPORTING NAME.BAS INTO THE EMULATOR (BASIC; EMULATOR 2.10)
---------------------------------------------------------------------------
The emulator's Options > Import File copied a PC file NAME.BAS (a BASIC source) as a data
file. The P-System reads NAME.BAS as a text file, whose first 1K is the editor's header, so
the first 1K of the source was lost. UCSD-Pascal_Windows_Emulator 2.10 makes an imported
NAME.BAS a text file, as it does NAME.TEXT, NAME.C and NAME.H, and its Export File writes
every text file back as PC text (CR LF, no header), NAME.BAS, NAME.C and NAME.H included.
BASIC.BLK rebuilt (LANGUAGE.TEXT and DESIGN.TEXT say so). Checked with UCSD-BASIC's new
importtest (PI.BAS from Windows imported, compiled, run, exported back the same) and
UCSD-C's subvolxfertest. Emulator: 2.10 for the Import of NAME.BAS.

BC'S ERROR MESSAGES: THE RIGHT LINE, AT MOST 10 (BASIC)
---------------------------------------------------------------------------
An error BC found at the end of a statement ("the end of the statement expected", "TO
expected, not ...") was reported with the next line's number and text; it now names the
line it is in. The 10th error ends the compile at once (it went on to 30, and the first ones
scrolled off the screen). The end of a block is named in the messages: "END IF without its
block" (it said "? without its block"). BASIC.BLK rebuilt (the six code files, the sources,
DESIGN.TEXT). Checked with UCSD-BASIC's errtest (now eight sources full of mistakes, each
line checked), runtests, selfcompile (all seven identical), smalltest, crtest, chaintest and
voltest under SYSTEM.C and SYSTEM.PASCAL. Emulator: any.

RANDOMIZE TIMER (BASIC)
---------------------------------------------------------------------------
In BC's BASIC, RANDOMIZE TIMER failed with a run-time error: RANDOMIZE converted its argument
to an INTEGER, and TIMER (seconds since midnight, with a fraction) does not fit one after 9:06
in the morning, or whenever it has a fraction. RANDOMIZE now takes any number; a small whole
number gives the same sequence as before. DEMO/GUESS, which starts with RANDOMIZE TIMER, works.
(With the emulator's Options > Host Clock off, TIMER is 0, and RANDOMIZE TIMER gives the same
sequence each run.) BASIC.BLK rebuilt (LIB/BASLIB.OBJ, the compiler's six code files, the
sources, LANGUAGE.TEXT, the new TEST/RANDOM). Checked with UCSD-BASIC's runtests (the new test
random), selfcompile (all seven identical), errtest, smalltest, crtest, chaintest and voltest
under SYSTEM.C and SYSTEM.PASCAL. Emulator: any.

TYPE SUFFIXES: ! DOUBLE, # SINGLE, ~ BYTE (BASIC)
---------------------------------------------------------------------------
In BC's BASIC the type suffixes ! and # have traded meanings: # (or no suffix) is SINGLE and
! is DOUBLE, for variables and for numbers (1.5! is a DOUBLE). This is not QuickBASIC's way
round. The new suffix ~ declares a BYTE variable (b~ = 300 makes 44); DIM b AS BYTE and b~ are
the same variable. Every BASIC source on the volume (the compiler, the library, the demos,
the tests) is converted, and LANGUAGE.TEXT describes the new suffixes. Programs written for
the earlier suffixes need ! and # swapped. BASIC.BLK rebuilt (the six code files,
LIB/BASLIB.OBJ, all sources, the manuals, the new TEST/SUFFIX). Checked with UCSD-BASIC's
runtests (the new test suffix), selfcompile (all seven identical), errtest, smalltest,
crtest, importtest, chaintest and voltest under SYSTEM.C and SYSTEM.PASCAL. Emulator: any.

BITWISE & AND | (BASIC)
---------------------------------------------------------------------------
BC's BASIC has the bitwise operators & (and) and | (or) for INTEGER and BYTE values; & of two
strings still joins them, and a SINGLE or DOUBLE operand is an error. They bind tighter than
the comparisons: IF flags & 4 = 4 tests bit 2. &H, &O and &B start a number only when a digit
of that base follows, so a&b is a AND b. BASIC.BLK rebuilt (the six code files, the sources,
LANGUAGE.TEXT, the new TEST/BITWISE). Checked with UCSD-BASIC's runtests (the new test
bitwise), errtest (a new case), selfcompile (all seven identical), smalltest, crtest,
importtest, chaintest and voltest under SYSTEM.C and SYSTEM.PASCAL. Emulator: any.

RUN-TIME ERRORS SAY THEIR LINE: BCDEBUG AND NAME.MAP (BASIC)
---------------------------------------------------------------------------
A run-time error of a program BC made now says where it was. Linked with -MAP (BC -MAP NAME),
the program has a map, NAME.MAP, beside its code file: each segment's procedures by number
(S#, P#) and where each line's code starts. After the error's message the program runs the
new BASIC:BCDEBUG.CODE, which finds the program (in a sub-volume too), its map and its
source, and says
    Run-time error 9: Subscript out of range
    RTERR.BAS line 8, in FILL (S# 1, P# 3, I# 73):
    x(a) = a
Without the map (or without BCDEBUG) each call's numbers are said, the innermost first:
s=1,p=47,i=30 s=1,p=3,i=73 s=1,p=2,i=36. The code file is the same with or without -MAP.
"Out of memory" is said the same way. BASIC: is now 4200 blocks (was 4000): BCDEBUG, its
source and the larger object files. BASIC.BLK rebuilt (the seven code files, LIB/BASLIB.OBJ,
the sources, the manuals, the new TEST/RTERR ... RTERR4). Checked with UCSD-BASIC's runtests
(the four new tests, also in the Harvard layout and Z80 mode), selfcompile (all eight
identical), errtest, smalltest, crtest, importtest, chaintest (with an error in a sub-volume)
and voltest under SYSTEM.C and SYSTEM.PASCAL. Emulator: any.

DEMO/AMAZING: A MAZE, ITS SIZE FROM THE COMMAND LINE (BASIC)
---------------------------------------------------------------------------
BASIC:/DEMO/AMAZING.BAS prints a random maze with one path through it, and the path. From
UCSD-C's shell, AMAZING 13 10 (or 13,10) makes a maze 13 squares long and 10 wide; without a
size, or with one out of range (1 to 49), it asks for it. DEMOS.TEXT compiles it with the
other demos. Run from X(ecute it always asks. A maze filled before it had an exit through the
bottom now gets one (its solution's walk ran off the maze before). A run-time error now ends
a program with exit status 1 also when BCDEBUG is not there. BASIC.BLK rebuilt (LIB/BASLIB.OBJ,
DEMO/AMAZING.BAS, DEMOS.TEXT, the manuals). Checked with UCSD-BASIC's runtests, selfcompile
(all eight identical), errtest, smalltest, crtest, importtest, chaintest under SYSTEM.C and
SYSTEM.PASCAL, voltest; AMAZING run with 6 8, 5,4, 4 3 and with its size typed. Emulator: any.

BASIC PROGRAMS AND THE SHELL'S REDIRECTIONS: >FILE, >>FILE, <FILE, | (BASIC)
---------------------------------------------------------------------------
UCSD-C's shell leaves >NAME, >>NAME and <NAME on a program's command line for the program's
library to do. BC's library did not, so AMAZING 10 10 >TMP.TEXT wrote to the screen, and
AMAZING 15 15 | MORE made no #4:PIPE1.TEXT for MORE to read ("cannot open it"). Now a BASIC
program takes them off COMMAND$ as a C program does: what it PRINTs to the console goes into
the file (>> appends), INPUT and LINE INPUT read the < file's lines, and pipes work both ways
(a BASIC program into MORE, GREP or WC, or another program's output into one). A run-time
error's message still goes to the screen. BASIC: is now 4800 blocks: every program links the
library's OPEN for it. BASIC.BLK rebuilt (LIB/BASLIB.OBJ, the seven code files, the manuals).
Checked with UCSD-BASIC's runtests, selfcompile (all eight identical), errtest, smalltest,
crtest, importtest, chaintest (the redirections and a pipe from the shell; SYSTEM.C and
SYSTEM.PASCAL) and voltest under SYSTEM.C and SYSTEM.PASCAL. Emulator: any.

DEMO/AMAZING UPDATED (BASIC)
---------------------------------------------------------------------------
BASIC:/DEMO/AMAZING.BAS is replaced by its author's new version: the solution is drawn four
columns a square, with the column numbers above it, and the order in which the squares were
made (the numbers beside the maze) is no longer printed (the lines are left in the program as
comments). BASIC.BLK rebuilt (DEMO/AMAZING.BAS, FILES.TEXT). The program compiles; no
regression tests were run. Emulator: any.

VI: dG AND dgg, u (UNDO), NO STK OFLOW ON A SAVE (TOOLS)
---------------------------------------------------------------------------
TOOLS:VI.CODE: dG deletes to the last line, dgg to the first, NdG and Ndgg to line N (and c,
y, > and < with G and gg).  u undoes the last change -- a command, with what its insert typed
-- and u again redoes it, as in classic vi (u did nothing before); a change larger than the
memory left has no undo, and says so.  A save (ZZ, :w) after some editing could stop vi with
*STK OFLOW* in the normal layout and Z80 mode: the OS's open and close of a file NEW a 2 KB
directory when they have none, and the stack had not that much left.  Now vi lends the OS 2 KB
of its window for the directory while it opens or closes a file (the window's text is parked in
VI.SWAP meanwhile), keeps the open's stack free (yanks and undo records that would take it are
refused with a message), and an open without the room is refused, not crashed.  TOOLS.BLK
rebuilt (VI.CODE, SRC/VI, MAN.TEXT).  Checked with UCSD-C's vitest (also the Harvard layout,
Z80 mode, --build), viscreentest, vipagetest, vipostest, viswaptest, vicrtest, visubvoltest
(both modes), viaddrtest, viscrolltest, mantest and quicktest; u against vim -C on Linux.
Emulator: 2.04 or later (as before).

BC'S TABLES LEAVE OUT WHAT A MODULE NEVER USES (BASIC)
---------------------------------------------------------------------------
Every module of BC includes BCCOM's and BCGENCOM's constants and BCPROCS's DECLAREs, most of
which it never uses; BCGEN made a symbol for each.  Now BCLEX marks, at the end of the token
file, each module-level CONST name and DECLARE whose name (with any suffix) appears nowhere
else, and BCGEN makes no symbol for them; a DECLARE line's parameters and a procedure's use
of a module-level name no longer count as names either.  The code is the same: every object
of BC's sources, the library, the demos and the tests is byte for byte what it was.  Compiling
BC's own modules in the Harvard layout leaves 1,800 (BCGEN) to 4,800 (BCEMIT) words more (a
step towards BC compiling itself in Z80 mode, which still does not fit).  BASIC.BLK rebuilt
(BCLEX.CODE, BCGEN.CODE, SRC/, DESIGN.TEXT).  Checked with UCSD-BASIC's runtests, errtest,
selfcompile (all eight identical), smalltest, and voltest under SYSTEM.C and SYSTEM.PASCAL.
Emulator: any.

BCASM, A FOURTH PASS: THE CODE OUT OF BCGEN; CHAIN WITHOUT A FILE OPENED (BASIC)
---------------------------------------------------------------------------
BC is now eight programs: BCGEN (pass 3) writes each procedure's code as records to the
stream BCTEMP.ASM, and the new BCASM.CODE (pass 4) assembles them into the object file and the
listing's records, byte for byte what BCGEN made in memory before; BCGEN no longer holds a
procedure's code, labels, jumps, calls or lines.  BC's programs chain to each other without
opening a file: the driver finds where each one starts on its volume and puts that into the job
file, and the library's CHAIN (now a small segment of its own, RTCHAIN) runs it from there.
BCLEX keeps its names as hashes.  So BC needs less memory: compiling PI in Z80 mode leaves BCGEN
3,062 words (was 1,410), and in Z80 mode BC now compiles three of its own modules (BCUTIL,
BCTOK, BCDECL); the larger ones still do not fit.  BASIC.BLK rebuilt (BCASM.CODE and the other
code files, SRC/ with BCASM.BAS, LIB/ with RTCHAIN.BAS and BASLIB.OBJ, the manuals).  Checked
with UCSD-BASIC's runtests, errtest, selfcompile (all nine identical), smalltest, chaintest and
voltest under SYSTEM.C and SYSTEM.PASCAL, crtest.  Emulator: any.

BCLEX: ONE NAME TABLE (BASIC)
---------------------------------------------------------------------------
BCLEX keeps one table of names (hashes) instead of two, and grows it 256 entries at a time:
compiling BC's BCEMIT module in Z80 mode it now has 1,141 words left at its least (576
before).  The code BC makes is the same.  BASIC.BLK rebuilt (BCLEX.CODE, SRC/BCLEX.BAS,
DESIGN.TEXT).  Checked with UCSD-BASIC's runtests, errtest, selfcompile (all nine identical),
smalltest, chaintest and voltest under SYSTEM.C and SYSTEM.PASCAL, crtest.  Emulator: any.

LIBRARY: MORE IN RTSELDOM (BASIC)
---------------------------------------------------------------------------
The library's _RTINIT (the start), _KILL (KILL) and _ERRTEXT (the run-time errors' texts)
are now in its seldom segment RTSELDOM; a run-time error gives the heap back before it says
its message, so "Out of memory" still has room for it.  Every BASIC program's resident code
is smaller: compiling PI in Z80 mode BCGEN has 3,499 words left at its least (3,062 before).
BASIC.BLK rebuilt (the code files, LIB/RTCORE.BAS, LIB/RTFILE.BAS, BASLIB.OBJ, DESIGN.TEXT).
Checked with UCSD-BASIC's runtests, errtest, selfcompile (all nine identical), smalltest,
chaintest and voltest under SYSTEM.C and SYSTEM.PASCAL, crtest.  Emulator: any.

BCGEN: SEGMENTS PLACED AGAIN (BASIC)
---------------------------------------------------------------------------
BCGEN's pass-3 segments were placed again from the call graph -- now counting the code in
memory along every chain with the library's seldom segment (OPEN in pass 2), and how often
each call is made compiling BC's own sources (a call into a segment not in memory reads it
from the disk).  1,460 bytes less code in memory at the most and 29% fewer segment reads;
BCASM now removes the token file.  Compiling PI in Z80 mode BCGEN has 4,203 words left at
its least (3,499 before); BC's BCUTIL, BCTOK and BCDECL modules compile in Z80 mode with
2,150 to 2,550 words left.  The code BC makes is the same.  BASIC.BLK rebuilt (BCGEN.CODE,
BCASM.CODE, SRC/BCGEN.BAS, BCEXPR.BAS, BCEMIT.BAS, BCASM.BAS, DESIGN.TEXT).  Checked with
UCSD-BASIC's runtests, errtest, selfcompile (all nine identical), smalltest, chaintest and
voltest under SYSTEM.C and SYSTEM.PASCAL, crtest.  Emulator: any.

BCLEX: CONSTANTS PUT IN AS NUMBERS; BASIC.BLK 6000 BLOCKS (BASIC)
---------------------------------------------------------------------------
BC's lexer now writes a module-level integer CONST's value where the module uses it, so the
code generator makes no symbol for it (BC's own modules use 50 to 165 such constants: opcodes,
tokens, keywords).  A use is the CONST's only if two independent hashes of the name and its
base name's hash all match; not where a name is declared or assigned, nor after GOTO, GOSUB,
RESTORE, RESUME or RETURN.  The code BC makes is the same.  BC's BCEMIT module now compiles
itself in Z80 mode (with BCUTIL, BCTOK and BCDECL); BCEXPR and BCGEN still need more memory.
BASIC.BLK is now 6000 blocks (4800 before): rebuilding the compiler with @BASIC:ALL had no room
left for its eight new code files.  BASIC.BLK rebuilt (BCLEX.CODE, BCERR.CODE, SRC/BCLEX.BAS,
BCKW.BAS, TEST/CONSTIN.BAS, DESIGN.TEXT).  Checked with UCSD-BASIC's runtests, errtest,
selfcompile (all nine identical), smalltest, chaintest and voltest under SYSTEM.C and
SYSTEM.PASCAL, crtest.  Emulator: any.

BCLEX: EVERY CONST IS THE LEXER'S (BASIC)
---------------------------------------------------------------------------
BC's lexer now reads every CONST statement itself and writes the constant's value wherever its
name comes after (integer expressions of + - * \ MOD AND OR XOR NOT and parentheses; one real
or string): the code generator no longer has CONSTs at all.  A CONST's name means only that
constant in its module: declaring it again (a variable, parameter, procedure, label, another
CONST), assigning it, using it after GOTO or GOSUB, or using it before its CONST is an error.
The code BC makes is the same.  BC's BCEXPR module now compiles itself in Z80 mode as well
(with BCUTIL, BCTOK, BCDECL and BCEMIT); only BCGEN does not yet.  BASIC.BLK rebuilt (the code
files, SRC/, TEST/, LANGUAGE.TEXT, DESIGN.TEXT).  Checked with UCSD-BASIC's runtests, errtest,
selfcompile (all nine identical), smalltest, chaintest and voltest under SYSTEM.C and
SYSTEM.PASCAL, crtest.  Emulator: any.

BCGEN: BCGEN.BAS AND BCEXPR.BAS SPLIT; EVERY MODULE COMPILES IN Z80 MODE (BASIC)
---------------------------------------------------------------------------
BC's two largest code-generator modules are each split in two by what their procedures use:
bcgen.bas (the pass, procedures, blocks, labels) and the new bcstmt.bas (the statements),
bcexpr.bas (parsing) and the new bcexgen.bas (an expression's code), with bcbuilt.bas (the
built-in functions' codes) included by both.  The code BC makes is the same.  In Z80 mode BC
now compiles every one of its 16 modules (1,000 to 3,850 words to spare); linking its programs
in Z80 mode does not fit yet.  BASIC.BLK rebuilt (BCGEN.CODE, SRC/ with BCSTMT.BAS, BCEXGEN.BAS
and BCBUILT.BAS, DESIGN.TEXT; BUILD compiles the two new modules).  Checked with UCSD-BASIC's
runtests, errtest, selfcompile (all nine identical), smalltest, chaintest and voltest under
SYSTEM.C and SYSTEM.PASCAL, crtest.  Emulator: any.

BCLINK: BC BUILDS ITSELF IN Z80 MODE (BASIC)
---------------------------------------------------------------------------
BC's linker now keeps names as two hashes instead of strings, writes each procedure's
references to a temporary file (:BCTEMP.LNK) instead of keeping them in memory, sizes its
tables so BC's own programs never grow them, and keeps its once-only phases in segments of
their own.  With that BC's eight programs link in Z80 mode (1,072 to 2,373 words to spare),
and BC rebuilds itself completely in Z80 mode -- every module compiled, every program and
the library linked, each byte for byte the host's.  The code files the linker makes are the
same.  BASIC.BLK rebuilt (BCLINK.CODE and the other code files, SRC/BCLINK.BAS,
SRC/BCUTIL.BAS, DESIGN.TEXT).  Checked with UCSD-BASIC's runtests, errtest, selfcompile (all
nine identical; and in Z80 mode), smalltest, chaintest and voltest under SYSTEM.C and
SYSTEM.PASCAL, crtest.  Emulator: any.

BC'S OWN MAPS ON THE VOLUME; -MAP PER BATCH FILE (BASIC)
---------------------------------------------------------------------------
BASIC.BLK (now 8000 blocks) has the compiler's maps, BC.MAP ... BCDEBUG.MAP, beside its code
files, so a run-time error inside BC itself says its source line (in Z80 mode too).
BASIC:/SRC/BUILD links with -MAP and BASIC:INSTALL moves the new maps along with the new code
files.  -MAP in a batch file now applies only to that file's links (and the batch files it
names): before, it applied to the whole job, so @BASIC:ALL also mapped every demo and test, and
the TEST sub-volume reached the 77 files a UCSD directory holds (Run-time error 53).  Checked
with UCSD-BASIC's runtests, errtest, selfcompile (all nine identical), smalltest, chaintest and
voltest under SYSTEM.C and SYSTEM.PASCAL, crtest.  Emulator: any.

BASIC2.BLK: B2, THE SECOND BASIC COMPILER (NEW DISK, VOLUME BASIC2:)
---------------------------------------------------------------------------
A new disk, volume BASIC2: (9000 blocks), from the Rewrite branch of
https://github.com/Bio-Printer/UCSD-BASIC: B2, a rewrite of BC's architecture.  It compiles the
same language (and #DEFINE, #UNDEF, #IFDEF, #IFNDEF, #ELSE, #ENDIF; B2 -D NAME,NAME defines
names for the compiles after it) into the same code files, with the same run-time library,
run-time error messages and batch files, but in many small passes, each a program of its own
with all of memory for its tables: B2 (the driver), B2LEX (the characters, #INCLUDE, #IFDEF),
B2CONST (the CONSTs, the header's counts), B2SYN (the statements' syntax), B2DECL, B2NAME (every
name resolved: no later pass has a symbol table), B2EXPR, B2CTL (IF, FOR, DO, SELECT ...), B2STMT
(PRINT, INPUT, OPEN ...), B2ASM (the object file), B2LIST, B2LINK, B2ERR, B2DEBUG.  Each pass
reads the file the one before wrote and writes the next; its tables are as large as counts in
that file's header say (nothing grows); -K keeps the files (NAME.W0 ... NAME.W7, each BASIC line
in it above what it has become).  The volume is laid out as BASIC: is: B2.CODE ... B2DEBUG.CODE
and their maps at the top, README.TEXT, LANGUAGE.TEXT, B2DESIGN.TEXT, DESIGN.TEXT, ALL.TEXT,
INSTALL.TEXT; SRC/ B2's sources (@BASIC2:/SRC/BUILD rebuilds it as BASIC2:B22.CODE,
B2LEX2.CODE ...), LIB/ the library compiled by B2 (a run-time error runs B2DEBUG, looked for on
BASIC2:), DEMO/, TEST/.  The programs are named B2*, so BASIC: and BASIC2: can be mounted
together.  Checked with UCSD-BASIC's runtests --b2 (22 of 22), b2self (B2 and its library rebuilt
on the P-System: all 14 identical) and voltest2 (@BASIC2:ALL: every program, map and the
library the host's; every demo and test compiled; STATS, PI and PROCS run; @BASIC2:INSTALL, and
the new B2 compiles and runs DEMO/HELLO).  Emulator: any -- B2 rebuilds itself completely in
Z80 mode too (b2self: all identical; every pass with 3,700 words or more to spare).

BASIC2: LENGTH STRINGS, PRINT USING, USING$ (BASIC2)
---------------------------------------------------------------------------
B2's language has two more things.  LENGTH: DIM name AS STRING LENGTH 20, line$ LENGTH 4096, an
array DIM t(500) AS STRING LENGTH 8 (its strings held in the array itself, no block of their own:
the memory it saves), and in SHARED, COMMON, STATIC and parameters (SUB s (t AS STRING LENGTH 3,
v() AS STRING LENGTH 8)); a longer value assigned keeps its first n characters.  A string may now
be up to 32000 characters long (a length byte 255 and a word after it): every string function,
operator and statement takes strings of any length mixed; the long temporaries are on the heap,
given back after their statement.  PRINT [#n,] USING format$; items and USING$(format$, items):
QuickBASIC's format (# . , + - $$ ** **$ ^^^^, ! & \  \, _).  The library's new module RTUSING;
LANGUAGE.TEXT says it all.  BASIC2.BLK rebuilt (the code files, SRC/, LIB/, TEST/ with LENGTHS and
USING).  Checked with UCSD-BASIC's runtests --b2 (24 of 24), b2self, crossb2, errtest --b2 and
voltest2.  Emulator: any.

BASIC2: Z80 MODE WITH LENGTH STRINGS (BASIC2)
---------------------------------------------------------------------------
B2 with LENGTH strings and PRINT USING rebuilds itself in Z80 mode again: b2self in Z80 mode,
BASLIB and all 15 programs identical.  The symbol tables' lengths are a sparse list (only what
has a LENGTH), B2NAME opens its files before it loads its symbols, and the driver deletes the
intermediate files.  The least free memory: 1,805 words compiling B2's largest modules, 954
linking.  B2DESIGN.TEXT section 8 has the figures.  BASIC2.BLK rebuilt; checked with voltest2.
Emulator: any.

BASIC2: THE MAP SUB-VOLUME (BASIC2)
---------------------------------------------------------------------------
B2 -K's files (NAME.W0 ... NAME.W7, each pass's) and -MAP's NAME.MAP now go into the sub-volume
BASIC2:/MAP (1600 blocks), not beside the program; without it, beside the source as before.
Each names the source's path with its volume's name (WORK:/A/PROG.BAS, not #5: or the prefix):
the W files in their header, the object file in a record of its own (left out of a library),
the map in a MODULE line for each module with its source and object file.  B2DEBUG reads its
map from BASIC2:/MAP and finds a source line by the map's paths; B2DUMP NAME.W5 finds the file
there.  B2's own maps are in MAP/ too; INSTALL moves BUILD's there.  In the shell, TYPE
BASIC2:/MAP/NAME.MAP shows a map; B2DUMP NAME.Wn writes NAME.Dn beside it (README.TEXT has a
table of what each file holds).  The volume is 10000 blocks.  Checked with UCSD-BASIC's
runtests --b2, errtest --b2, b2self, crossb2 and voltest2 (which runs B2 -K -MAP, B2DUMP and
B2DEBUG there).  Emulator: any.

BASIC2: -K FOR A WHOLE BUILD; DISK FULL REPORTED (BASIC2)
---------------------------------------------------------------------------
B2 -K -MAP @SRC/BUILD stopped at B2CONST without a word: BASIC2:/MAP was full, and the run-time
library ended the program silently (the file that filled the disk failed again as the error
closed the files; exit status 0).  Now a full disk says "Run-time error 61: Disk full" (exit
status 1), and -K's files go into one sub-volume a pass, BASIC2:/MAP/W0 ... W7 (1500 blocks
each; a whole build is 140 files, 7900 blocks, more than one sub-volume's 77 files hold).
B2DUMP NAME.W5 finds the file there.  The volume is 21000 blocks.  Checked with UCSD-BASIC's
runtests (BC and --b2), errtest, selfcompile, b2self, crossb2, voltest2, and B2 -K -MAP
@SRC/BUILD on the P-System to its end.  Emulator: any.

BASIC: THE RUN-TIME LIBRARY'S DISK-FULL FIX (BASIC)
---------------------------------------------------------------------------
BASIC.BLK rebuilt with the run-time library's fix: a program whose file filled its disk (or
its sub-volume) ended silently with exit status 0 -- the library closed every file before its
message, the full file failed again as it closed, and the error routine, entered twice, ended
the program at once.  Now it says "Run-time error 61: Disk full" and the exit status is 1.  BC's
code files and BASLIB.OBJ are rebuilt with it (the library also has B2's LENGTH strings and
PRINT USING support, which BC's programs do not use).  Checked with UCSD-BASIC's runtests,
errtest, selfcompile (nine IDENTICAL), voltest and voltest --pascal, smalltest, chaintest and
crtest.  Emulator: any.

BASIC2: INSTALL AND DUMPALL IN SRC; DUMPS IN MAP/D0 ... D7 (BASIC2)
---------------------------------------------------------------------------
BASIC2:/SRC now holds three batch files beside each other: BUILD (B2 rebuilt from its sources),
INSTALL (moved there from BASIC2:INSTALL: in UCSD-C's shell, @BASIC2:/SRC/INSTALL puts the
rebuilt programs and their maps in place) and DUMPALL (in the shell, after B2 -K -MAP
@BASIC2:/SRC/BUILD, @BASIC2:/SRC/DUMPALL runs B2DUMP on all 140 NAME.Wn files).  B2DUMP's
dumps go into new sub-volumes BASIC2:/MAP/D0 ... D7 (1900 blocks each), an old one replaced:
TYPE BASIC2:/MAP/D5/B2KW.D5 shows one.  The volume is 32000 blocks.  Checked: the -K build,
DUMPALL and INSTALL on the P-System, and voltest2.  Emulator: any (2.12's Export All copies the
dumps to a Windows folder as text).

BASIC2: B2DUMP'S DUMPS BESIDE THE SOURCE; -MAP FOR BASIC2:/MAP (BASIC2)
---------------------------------------------------------------------------
B2DUMP NAME.Wn now writes NAME.Dn beside the module's source (the path the W file records:
BASIC2:/TEST/RTERR.W5's dump is BASIC2:/TEST/RTERR.D5; beside the W file when the source is not
on line).  B2DUMP -MAP NAME.Wn puts it into BASIC2:/MAP/Dn as before; BASIC2:/SRC/DUMPALL uses
-MAP for a whole build's 140 dumps.  Checked: the -K build, DUMPALL and INSTALL on the
P-System, and voltest2 (both places).  Emulator: any.

TOOLS: ECHO, HEAD, TAIL, SORT, UNIQ, TR, CUT, TEE; BIGGY 1.33 (TOOLS, UCSD-C, TCEXTRA, TCTESTS, BIGGY)
---------------------------------------------------------------------------
Eight text tools on TOOLS: (sources in TOOLS:/SRC/NAME, a page each in MAN), as coreutils'
do it in the C locale:
    ECHO [-neE] ARG ...                 its arguments (-e: \t \n \040 ... are characters)
    HEAD / TAIL [-n N] [-c N] [-qv] F   the first / last lines or bytes (HEAD -n -N: all but
                                        the last N; TAIL -n +N: from line N on)
    SORT [-bdfinrsuc] [-t C] [-k KEY] [-o F] [-S N] [-T VOL] F ...
                                        lines sorted: keys, fields, numbers, -u, -o; what does
                                        not fit in memory goes through temporary files
    UNIQ [-cdDiu] [-f N] [-s N] [-w N] [IN [OUT]]   a run of the same line once
    TR [-cdst] SET1 [SET2]              characters changed, deleted, squeezed
    CUT -b | -c | -f LIST [-d C] [-s]   parts of lines
    TEE [-a] F ...                      the standard input to files as well
FILE names take the wild cards of DIR (SORT *.TEXT, HEAD -3 #5:*.C, CUT -c1-8 A/*.H): the C
library's new forfiles() (UCSD-C:/SRC/LIB/FILEARGS.C).  TOOLS.BLK is 5000 blocks now.
A new file gets the largest free area of its disk until it is closed, so TEE's files,
SORT's -o and temporary files and UNIQ's OUTPUT cannot be on the disk where >FILE, or the
shell's pipe file on #4, is being written: the tools say so (another disk works; SORT -T
VOL for its temporary files; >FILE[*] leaves room, and the library now takes
NAME.TEXT[*] for a text file).
BIGGY 1.33: SYSTEM.SHELL built with that library (VERSION.TEXT revision 1.33).
TOOLS.BLK, UCSD-C.BLK (the library, FILEARGS.C, DIRS.H, STDIO.C), TCEXTRA.BLK and
TCTESTS.BLK (programs relinked) and Big_Disk.BLK updated; extracted files, report and
manifest regenerated.  Checked: UCSD-C's texttest (144 checks against the host's
coreutils, both modes), quicktest, runtests, selfcompile, greptest, pexectest, vitest and
mantest.  Emulator: any.

FILES' TIMES OF DAY; MAKE, TOUCH, DATE; BIGGY 1.34 (BIGGY, U134.4 v1.16, SYS-C, UCSD-C, TOOLS, TCEXTRA, TCTESTS)
---------------------------------------------------------------------------
A file now gets the time of day it was written, to the second, as well as
its date.  A directory entry has no field for it, but two have room:
DFKIND's word uses only its low 4 bits and DLASTBYTE only its low 10.  The
time -- seconds since midnight + 1, 0: none -- has its low 11 bits in DFKIND's
bits 4..14 and its high 6 in DLASTBYTE's bits 10..15.
U134.4_OS_SOURCE_v1.16.BLK (new): FCLOSE writes the time with the date
(GLOBALS.TEXT: FILLER2 0..2047, the new DTIMEHI after DLASTBYTE; SYSTEM.B.TEXT)
from TIME's answers of emulator 2.13 (PC date and time on); THEDATE follows
the PC's date past midnight.  A new or changed file gets now, an unchanged
one keeps its time, a Filer copy keeps its date but gets no time.
Big_Disk.BLK, BIGGY 1.34: SYSTEM.PASCAL compiled from v1.16, SYSTEM.C (the
same in C: SYS-C.BLK's sources), SYSTEM.SHELL (DIR shows files' times; a
batch line that starts with - does not stop the batch when it fails).
Do not boot an OLDER BIGGY (1.27 to 1.33: their SYSTEM.C) with disks written
by 1.34: its check of a new disk removes entries with a time as bad ones.
Two-digit years: 00-69 are 2000-2069, 70-99 are 1970-1999.
TOOLS.BLK: MAKE (MAKEFILE.TEXT: rules, %-pattern rules, variables, $@ $< $^
$? $*, functions; built-in rules for CC; it writes the recipes into
#4:MAKEn.TEXT and the shell runs them after it), TOUCH (-c -d -t -r) and DATE
(-r, +FORMAT), with MAN pages.  UCSD-C.BLK: the library's FTIME.C (files'
dates and times), DIRS.H, LIBS.TEXT (the join in two lines: CC reads 150
characters of a batch line).  TCEXTRA.BLK, TCTESTS.BLK: relinked.
tools/extract_all.py: DLASTBYTE's low 10 bits.  Checked: UCSD-C's
maketest (both systems, both modes), quicktest, runtests, selfcompile,
texttest, pexectest, batchtest, redirtest, subvoltest, growtest,
krunchtest, xsubvoltest, keytest, subvolxfertest, mantest, voltest, vitest;
UCSD-SYSTEM-C's build.py, systest and filertest.  Emulator: 2.13 for the
times of day (an older one: the files get no time).

MAKEFILES IN PLACE OF THE BATCH FILES; MOUNT; MASTER: (BIGGY 1.35, UCSD-C, TOOLS, TCEXTRA, TCTESTS, SYS-C, PASCAL-C, BASIC, BASIC2, MASTER, SOURCE)
---------------------------------------------------------------------------
Every volume is now rebuilt with MAKE (TOOLS:) and makefiles, not CC's or
BC's batch files: each makefile compiles a module only when its source or a
file it includes is newer than its object (the files' times of day, BIGGY
1.34), and links what changed; MAKE -B ... does all of it.
  UCSD-C.BLK   MAKEFILE.TEXT (everything: the MAKE of the ones below, SYS-C's
               and PASCALC's), SRC/CC/MAKEFILE.TEXT (UCSD-C:CC2.CODE),
               SRC/LIB/MAKEFILE.TEXT (UCSD-C:/LIB/TCLIB2.OBJ) -- in place of
               ALL.TEXT, BUILD.TEXT and LIBS.TEXT
  TOOLS.BLK    SRC/MAKEFILE.TEXT (every tool; in place of SRC/TOOLS.TEXT);
               MAKE: a recipe line longer than the shell lets a program have
               runs as CC @#4:MAKEnRk (BC, B2 too: a command file it writes);
               MOUNT (new, emulator 2.14): MOUNT #n IMAGE gives a unit
               another disk image, by its name, from the folder of the one
               there (CSP 140); MOUNT alone lists the units and their images
  TCEXTRA.BLK, TCTESTS.BLK   MAKEFILE.TEXT (in place of DEMOS.TEXT, TESTS.TEXT)
  SYS-C.BLK    MAKEFILE.TEXT (in place of BUILD.TEXT)
  PASCAL-C.BLK SRC/MAKEFILE.TEXT (in place of SRC/BUILD.TEXT); PC.CODE: a
               code file named with a dot at its end is that name exactly
               (PC COMPILER SYSTEM.COMPILER.)
  BASIC.BLK, BASIC2.BLK   MAKEFILE.TEXT at the top and in SRC, LIB, DEMO and
               TEST (in place of ALL, INSTALL, BUILD, LIBS, DEMOS, TESTS and
               DUMPALL.TEXT); MAKE -f BASIC:MAKEFILE INSTALL, MAKE -f
               BASIC2:/SRC/MAKEFILE DUMPALL
  Big_Disk.BLK BIGGY 1.35: SYSTEM.SHELL stops a batch file at a line whose
               program cannot be run (no such program, a line too long)
MASTER.BLK (new, volume MASTER:): MAKE -f MASTER:MAKEFILE rebuilds
everything, the original programs too.  With BIGGY on #4, UCSD-C on #5,
MASTER on #9, TOOLS on #11 and the other images in the same folder (this
BLK_format), it runs each part's makefile after mounting its volume, then
MASTER:/ORIG/MAKEFILE: each source disk mounted on #10 in turn (the OS's on
#5, its $I names #5:; UCSD-C again after it), and that disk's makefile in
MASTER:/ORIG compiles its programs with PC (the Pascal compiler in C) into
MASTER:/ORIG/CODE: SYSTEM.COMPILER (U132.A v1.08), SYSTEM.LINKER (U132B.2),
L2 (U128 v1.06), SYSTEM.EDITOR (U126), BASIC.COMPILER and BASICIO (U130.1),
PASCALIO (U136.3), COPYDUPDIR, DISASM.II, EDITTORT11, LIBMAP, MARKDUPDIR,
RT11TOEDIT, SETUP (U138.3), ASMZ80 (U123.1), ASM11 (U124.1), SYSTEM.PASCAL
and SYSTEM.FILER (U134.4 v1.16).  SOURCE.BLK (new): an empty volume SOURCE:,
onto which the screen editor's sources are copied (its $I names SOURCE:).
Not made: the interpreters (U120, assembly).  Needs emulator 2.14 and P-Code
mode with Harvard Mode on (BC's and B2's own builds).
Checked: UCSD-C's origtest (every original program the host's PC's code
file), mastertest (everything, then nothing to be done), quicktest,
maketest (both systems, both modes), voltest, alltest, shellalltest,
batchtest, redirtest, pexectest, mantest; UCSD-BASIC's voltest (both
systems) and voltest2; UCSD-Pascal-compiler-written-in-C's psysbuild.
Emulator: 2.14 for MOUNT (the rest: 2.13).

PASM, THE P-CODE ASSEMBLER: U016.1_PCODE_ASSEM (new; TOOLS, MASTER)
---------------------------------------------------------------------------
U016.1_PCODE_ASSEM.BLK (new system disk, volume U016.1:): PASM, an
assembler for II.0 P-code, written in its own language.
  PASM.CODE      PASM NAME [CODE] from the shell (X(ecute U016.1:PASM asks
                 for NAME): NAME.TEXT into NAME.CODE (CODE.CODE; CODE. with
                 a dot: that name exactly); two passes, errors as FILE LINE:
                 what, and then no code file
  PASMDOC.TEXT   the language: .PROGRAM, .SEGMENT, .MAIN, .PROC, .PARAM,
                 .VAR, .GLOBAL, .EQU, .EXIT, .INCLUDE; every II.0 mnemonic
                 (short and long jumps, XJP case tables, CSP and CXP by
                 name); calls and functions; the code file's layout
  PASM.TEXT, PASMIO.TEXT, PASMLEX.TEXT, PASMGEN.TEXT   its source (about
                 4,500 lines of P-code)
  HELLO, PTEST   examples (.TEXT and .CODE): PTEST has procedures,
                 functions, recursion, globals, LDC, XJP and a second
                 segment called by CXP
  MAKEFILE.TEXT  MAKE -f U016.1:MAKEFILE: PASM rebuilt by itself, then the
                 examples
PASM.CODE is the code file of UCSD-C's host assembler (tools/pasm.py,
which bootstraps it); PASM on the P-System makes the same bytes, of itself
too.  MASTER.BLK: MAKE -f MASTER:MAKEFILE mounts U016.1_PCODE_ASSEM on #12
and runs its makefile (the PASM part).  TOOLS.BLK: MAKE -f takes a makefile
on a volume whose name has a dot (U016.1:MAKEFILE: .TEXT added).
Checked: UCSD-C's pasmtest (both modes), maketest (both systems, both
modes), quicktest, mastertest.  Emulator: any (2.14 for MASTER's MOUNT).

THE COMPILERS ON THE RP2040'S TOOLS: (UCSD-C, BASIC)
---------------------------------------------------------------------------
The RP2040 port (UCSD-Pascal-on-RP2040) cannot swap volumes in and out as
the emulator's units can, so it keeps every compiler, its libraries,
headers and sources on its one TOOLS: volume (tools/mktools.py there):
the programs at the top, BC's later passes in TOOLS:/BIN, the libraries
in TOOLS:/USR/LIB/C and /BASIC, the headers in TOOLS:/USR/INCLUDE/C.  The
compilers now look there too, after their own volumes, so nothing
changes where UCSD-C: and BASIC: are on line:
  UCSD-C.BLK   CC.CODE (UCSD-C ee80342): <x.h> in TOOLS:/USR/INCLUDE/C
               after UCSD-C:/INCLUDE, TCLIB.OBJ in TOOLS:/USR/LIB/C after
               UCSD-C:/LIB, TCMSGS.TEXT on TOOLS: after UCSD-C:; SRC/CC's
               MAIN.C, PP.C and UTIL.C with it
  BASIC.BLK    BC and its programs, BASLIB.OBJ (UCSD-BASIC Rewrite a2cfc7e):
               BC finds its programs in a sub-volume BIN of its disk too,
               BCLINK BASLIB.OBJ in TOOLS:/USR/LIB/BASIC after BASIC:/LIB,
               a run-time error BCDEBUG in TOOLS:/BIN after BASIC:; SRC/BC.BAS,
               SRC/BCLINK.BAS, LIB/RTWHERE.BAS with them; the documents as
               the Rewrite branch has them now
Checked: UCSD-C's findtest, ccsubvoltest, selfcompile, quicktest;
UCSD-BASIC's runtests, selfcompile (IDENTICAL nine times), errtest and
voltest (MAKE, MAKE again, INSTALL).  Emulator: 2.17.

BC -O DIR (BASIC.BLK)
---------------------------------------------------------------------------
BASIC.BLK: BC with -O DIR (UCSD-BASIC Rewrite da045c3): the compiles after
it put their objects into DIR (VOL: or a sub-volume VOL:/A/), not beside
their sources, as UCSD-C's CC -O.  The RP2040 port's TOOLS: rebuilds every
compiler one program at a time with all objects in TOOLS:/OBJ.  BC.CODE
and the other programs (BCUTIL's StepNames), README.TEXT, SRC/BC.BAS and
SRC/BCUTIL.BAS changed.  Checked: UCSD-BASIC's runtests, selfcompile
(IDENTICAL nine times), errtest, voltest.  Emulator: 2.17.

CC DELETES ITS PREPROCESSED SOURCE EARLY (UCSD-C.BLK)
---------------------------------------------------------------------------
UCSD-C.BLK: CC.CODE (UCSD-C 8ee6479) deletes TCTEMP.TEXT, the
preprocessed source, once it is compiled, before code generation (which
reads only TCTEMP.IR): its room goes to the object.  On the RP2040 port's
4 MB part, PC's BODYPART.C did not fit otherwise.  SRC/CC/MAIN.C with it.
Checked: UCSD-C's selfcompile, quicktest, findtest, fulltest.

GPIO PINS AND KBHIT IN UCSD-C'S LIBRARY (UCSD-C.BLK)
---------------------------------------------------------------------------
UCSD-C.BLK (UCSD-C 4c051f4): INCLUDE/PINS.H and the library module
pins.c -- the RP2040's GPIO pins through the ucsd-pico firmware (UCSD-
Pascal-on-RP2040 0.3.4), as MMBasic's SETPIN and PIN(): setpin(pin, cfg,
option) with OFF AIN DIN DOUT and PULLUP PULLDOWN, pin(pin), pinwrite(pin,
value), and timer() and pause(ms).  kbhit() (conio.c) now sees keys on the
native engine, which answers UNITBUSY "not busy" always: it asks for the
engine's key count (PX_KEYS_AHEAD) and exit() puts the key mode back.
LIB/TCLIB.OBJ, CC.CODE (built with the new library), INCLUDE/PSYS.H, the
library's sources and makefile changed.  Checked: UCSD-C's runtests in
both modes, selfcompile, quicktest.  Emulator: 2.17.

SETPIN AND PIN() IN BC (BASIC.BLK)
---------------------------------------------------------------------------
BASIC.BLK (UCSD-BASIC Rewrite 26a4a9b): BC has the RP2040's GPIO pins as
MMBasic has them -- SETPIN pin, cfg [, option] with OFF AIN DIN DOUT and
PULLUP PULLDOWN (words only in SETPIN, not reserved), PIN(pin) and
PIN(pin) = value -- through the ucsd-pico firmware (UCSD-Pascal-on-RP2040
0.3.6; elsewhere run-time error 71).  INKEY$ now sees keys on the native
engine (the engine's key count, as UCSD-C's kbhit()).  The eight programs,
their maps, LIB/BASLIB.OBJ and its sources (RTINPUT, RTCORE), the
compiler's sources (BCSTMT, BCEXPR, BCEXGEN, BCBUILT) and LANGUAGE.TEXT
(section 11, errors 70 and 71) changed.  Checked: UCSD-BASIC's runtests,
selfcompile (IDENTICAL nine times), errtest, voltest.  Emulator: 2.17.

THE VOLUMES THERE ARE TO MOUNT (Big_Disk.BLK BIGGY 1.36, TOOLS.BLK)
---------------------------------------------------------------------------
Emulator 2.18 has CSP 142 VOLADDR and 143 VOLINFO: the volumes a program
can MOUNT (CSP 140) -- the .BLK files beside the boot disk's image; on the
RP2040 port (UCSD-Pascal-on-RP2040 0.3.8) the volumes of its flash, and
VOLADDR their flash addresses.  Big_Disk.BLK, BIGGY 1.36: SYSTEM.SHELL's
VOLUMES (VOLS) lists the volumes not on line after the units (UCSD-C
d6a05d0); VERSION.TEXT.  TOOLS.BLK: MOUNT without arguments lists every
volume there is to mount, with the unit it is on (and on the RP2040 its
flash address); MAN.TEXT's SHELL and MOUNT pages; the other tools rebuilt
with the current library (<pins.h>, kbhit).  Checked: UCSD-C's
quicktest, pexectest and redirtest (BIGGY 1.36), MOUNT and VOLS in the
emulator's engine and the RP2040 simulator.  Emulator: 2.18.

AN HC-SR04 DISTANCE SENSOR: DISTANCE IN BC, distance() IN UCSD-C
---------------------------------------------------------------------------
The ucsd-pico firmware (UCSD-Pascal-on-RP2040 0.3.9) times an HC-SR04
ultrasonic sensor's echo: CSP 9 (TIME) with 25616 and TRIG + ECHO * 256
answers the echo's microseconds (58 a centimetre), or status 5: no echo.
BASIC.BLK (UCSD-BASIC Rewrite 2ddd098): BC's DISTANCE(trig, echo), a
SINGLE in centimetres or -1; the eight programs, their maps, LIB/BASLIB.OBJ
(RTINPUT's _DIST), the compiler's sources (BCEXPR: the built-in names'
table in three parts, BCEXGEN, BCBUILT) and LANGUAGE.TEXT (section 11)
changed.  UCSD-C.BLK (UCSD-C c9019a2): <pins.h>'s distance() and
PIN_NOECHO, LIB/TCLIB.OBJ and the library's sources.  Checked: UCSD-BASIC's
runtests, selfcompile (IDENTICAL nine times), errtest, voltest; UCSD-C's
quicktest and runtests; the HCSR04 demos in C, BASIC and Pascal on the
RP2040 simulator.  Emulator: 2.18.

THE C COMPILER IS UCSD-C: VOLUME UCSD-C:, UCSD-C.BLK (BIGGY 1.37 AND EVERY VOLUME THAT NAMES IT)
---------------------------------------------------------------------------
The C compiler is named UCSD-C everywhere: its repository
(github.com/Bio-Printer/UCSD-C), its volume UCSD-C: (BLK_format/UCSD-C.BLK,
Files_Extracted_*/UCSD-C), the name the compiler predefines (__UCSDC__),
and the text of every disk, file and report here, this README's earlier
entries too.  The compiler and its library look for TCMSGS.TEXT,
/LIB/TCLIB.OBJ and /INCLUDE on UCSD-C: (after the prefix and the boot
volume, as before); MAKE -f UCSD-C:MAKEFILE rebuilds everything.
  UCSD-C.BLK   rebuilt from the sources: CC.CODE, LIB/TCLIB.OBJ, the
               sources, headers, makefiles and README.TEXT.  Apart from
               the name every file is byte for byte what it was.
  TOOLS.BLK, U016.1_PCODE_ASSEM.BLK, MASTER.BLK   rebuilt: MAN.TEXT,
               PASMDOC.TEXT, the makefiles and the texts name UCSD-C; the
               programs are as they were apart from the name.
  TCEXTRA.BLK, TCTESTS.BLK, TCVERIF.BLK, TCEXPCT.BLK   rebuilt: the
               programs are linked with the current library (they were
               last built before <pins.h> and kbhit), SHELL.C is the
               current one (VOLUMES lists the volumes to mount), and
               STRINGS' expected output has the new name.
  Big_Disk.BLK BIGGY 1.37: VERSION.TEXT names UCSD-C and UCSD-C:; the
               other files are those of 1.36.
  SYS-C.BLK, PASCAL-C.BLK, BASIC.BLK, BASIC2.BLK   the name in their
               texts, sources and makefiles (MAKE -f SYS-C:MAKEFILE with
               UCSD-C: and TOOLS: on line), nothing else: SYS-C.BLK and
               BASIC.BLK are byte for byte what their repositories build.
  U134.4_OS_SOURCE_v1.11 ... v1.16   the name in the comments of the
               sources and in their README; the code is unchanged.
A program that tests the compiler's name tests __UCSDC__; a batch file or
makefile of your own that names the volume names UCSD-C:.
Checked: UCSD-C's quicktest, runtests (27 of 27), selfcompile (IDENTICAL),
voltest, pexectest, mantest, redirtest and findtest; the rebuilt UCSD-C.BLK,
SYS-C.BLK, BASIC.BLK and MASTER.BLK against the earlier disks with the
name replaced (identical).  Emulator: 2.18.


U128: ONE EDITOR VOLUME, U128_L2_YALOE_fixed (17-Nov-26)
---------------------------------------------------------------------------
BLK_format/U128_L2_YALOE_SOURCE_v1.06.BLK and the earlier (revision 1.03)
U128_L2_YALOE_fixed.BLK differed from the distribution in L2.TEXT only, and
1.06 contained everything 1.03 did. They are replaced by a single volume:
    U128_L2_YALOE_SOURCE   the distribution disk, untouched (reference).
    U128_L2_YALOE_fixed    the old _v1.06 volume (L2.TEXT, YALOE.TEXT,
                           VERSION.TEXT); every change from the distribution
                           in L2.TEXT is marked REV 1.06 and carries a
                           REVERT comment, so the original code can be
                           restored by hand. VERSION.TEXT lists the three
                           changes (MAXSW=131, SCREENWIDTH clamp, CLEANTITLE
                           exact names).
Only comments were added to the 1.06 code, so compiling L2 still gives
BIGGY's SYSTEM.EDITOR (code identical). Not recompiled here. The
older text above that names U128_L2_YALOE_SOURCE_v1.06 means this volume.
Removed from the collection: U128_L2_YALOE_SOURCE_v1.06 and the old
U128_L2_YALOE_fixed (rev 1.03), and the extracted folders of U134.4_OS_SOURCE
v1.11 .. v1.14 (their volumes were deleted; v1.15 and v1.16 remain).
