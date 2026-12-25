#!/usr/bin/env python3
"""Post-processes TTX Forge docx files (WPS compatibility, per docx skill toc.md):
1. Removes empty <w:pgNumType/> elements (cover section artifact).
2. Patches footer PAGE fields with explicit format switches:
   footer of the upperRoman section -> PAGE \\* ROMAN \\* MERGEFORMAT
   footer of the decimal section    -> PAGE \\* arabic \\* MERGEFORMAT
"""
import re, sys, zipfile, shutil, os

def main(path):
    tmp = path + ".tmp"
    shutil.copy(path, tmp)
    zin = zipfile.ZipFile(tmp, "r")
    names = zin.namelist()
    docxml = zin.read("word/document.xml").decode("utf-8")
    rels = zin.read("word/_rels/document.xml.rels").decode("utf-8")

    # map rId -> footer file
    rid2file = dict(re.findall(r'<Relationship[^>]*Id="([^"]+)"[^>]*Target="(footer\d+\.xml)"', rels))

    # find sectPr blocks and their pgNumType fmt + footerReference rIds
    footer_fmt = {}  # footer file -> roman|arabic
    for sect in re.findall(r"<w:sectPr[^>]*>.*?</w:sectPr>", docxml, re.S):
        fmt = None
        m = re.search(r'<w:pgNumType[^>]*w:fmt="([^"]+)"', sect)
        if m:
            fmt = "roman" if "oman" in m.group(1) else "arabic"
        for rid in re.findall(r'<w:footerReference[^>]*r:id="([^"]+)"', sect):
            f = rid2file.get(rid)
            if f and fmt:
                footer_fmt["word/" + f] = fmt

    # remove empty pgNumType
    docxml2 = docxml.replace("<w:pgNumType/>", "")

    zout = zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED)
    for item in names:
        data = zin.read(item)
        if item == "word/document.xml":
            data = docxml2.encode("utf-8")
        elif item in footer_fmt:
            xml = data.decode("utf-8")
            switch = "ROMAN" if footer_fmt[item] == "roman" else "arabic"
            xml = re.sub(r"(<w:instrText[^>]*>)\s*PAGE\s*(</w:instrText>)",
                         rf"\1 PAGE \\* {switch} \\* MERGEFORMAT \2", xml)
            data = xml.encode("utf-8")
        zout.writestr(item, data)
    zout.close(); zin.close(); os.remove(tmp)
    print("postprocessed", os.path.basename(path), "->", footer_fmt)

if __name__ == "__main__":
    for p in sys.argv[1:]:
        main(p)
