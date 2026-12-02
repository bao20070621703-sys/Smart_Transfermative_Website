// ======================= i18n =======================
let lang=(navigator.language||'vi').toLowerCase().startsWith('vi')?'vi':'en';
const EN={
'Chuyển đổi qua lại giữa ảnh và tài liệu (TXT, Word, PDF, PowerPoint, Excel), xuất ra Word, PDF (hỗ trợ tách trang), PowerPoint, Excel, TXT, JPG, PNG hoặc WebP và giữ nguyên giao diện gốc. Xử lý ngay trên trình duyệt, hỗ trợ dán ảnh Ctrl+V và chạy ngoại tuyến (PWA).':'Convert between images and documents (TXT, Word, PDF, PowerPoint, Excel) and export to Word, PDF (with page splitting), PowerPoint, Excel, TXT, JPG, PNG or WebP while preserving the original appearance. Processed 100% in your browser with Ctrl+V paste and offline PWA support.',
'Mặc định':'Default','Giao diện tối':'Dark','Giao diện nóng':'Hot themes','Giao diện lạnh':'Cool themes','🎨 Đổi giao diện':'🎨 Switch themes',
'Kéo thả, dán ảnh (Ctrl+V) hoặc bấm để chọn':'Drag & drop, paste (Ctrl+V), or click to browse images',
'JPG, PNG, WebP, BMP, GIF… chọn được nhiều ảnh cùng lúc':'JPG, PNG, WebP, BMP, GIF… multiple images at once',
'📚 Tài liệu (0)':'📚 Documents (0)','📚 Tài liệu ({0})':'📚 Documents ({0})','Xóa hết':'Clear all',
'Kéo thả tài liệu vào đây hoặc bấm để chọn':'Drag and drop documents here, or click to browse',
'TXT, DOCX, PDF, PPTX, XLSX, CSV · chọn nhiều file cùng lúc':'TXT, DOCX, PDF, PPTX, XLSX, CSV · multiple files at once',
'Ở chế độ "Giữ nguyên giao diện", tài liệu được dựng lại từng trang với phông chữ, màu sắc, bảng và hình ảnh rồi mới xuất; ở chế độ "Chỉnh sửa được", trang chỉ trích chữ, tiêu đề và bảng. Chuyển sang đúng định dạng gốc sẽ sao chép nguyên bản file (có thể nén). Excel và TXT luôn chỉ xuất chữ và bảng. PDF scan chỉ dùng được ở chế độ giữ nguyên giao diện.':'In "Preserve original layout" mode, each page is re-rendered with its fonts, colours, tables and images before export; in "Editable" mode, only text, headings and tables are extracted. Exporting to the original format copies the file intact (optionally compressed). Excel and TXT exports always contain text and tables only. Scanned PDFs work only in layout-preserving mode.',
'Khổ giấy':'Paper size','Hướng trang':'Orientation','Tự động theo ảnh':'Automatic (follow the content)','Luôn dọc':'Always portrait','Luôn ngang':'Always landscape',
'Lề trang (mm, 0 = ảnh full trang)':'Margins (mm, 0 = full-bleed)','Vị trí ảnh trên trang':'Position on the page','Sát phía trên':'Top','Căn giữa trang':'Centred',
'Chất lượng ảnh':'Image quality','Gốc (nặng, nét nhất)':'Original (largest, sharpest)','Cân bằng (khuyên dùng)':'Balanced (recommended)','Nhỏ gọn (file nhẹ)':'Compact (light file)',
'✨ Cải thiện HD (làm nét, cân màu, khử bụi)':'✨ HD enhancement (sharpen, colour balance, dust removal)',
'Phóng to ảnh (chỉ khi chọn Cải thiện HD)':'Upscaling (only with HD enhancement)','Giữ kích thước, chỉ làm nét':'Keep size, sharpen only','Phóng to 2×':'Upscale 2×','Phóng to 4× (chậm, tối đa 6000 px)':'Upscale 4× (slow, up to 6000 px)',
'Giảm dung lượng file':'Reduce file size',
'(tùy chọn): tự co ảnh vừa đủ độ nét theo khổ giấy (300 / 200 / 120 dpi, 250 dpi ở chế độ HD) và nén thông minh; với file cùng định dạng sẽ nén ảnh bên trong nhưng giữ nguyên phông chữ và bố cục. Bỏ tick để giữ chất lượng tốt nhất.':'(optional): resamples images to the sharpness the paper size requires (300 / 200 / 120 dpi; 250 dpi in HD mode) and compresses intelligently; for same-format files it recompresses the embedded images while keeping fonts and layout. Untick for maximum quality.',
'Định dạng xuất':'Export format','Văn bản (.txt)':'Plain text (.txt)','Ảnh JPG (.jpg)':'JPG image (.jpg)','Ảnh PNG (.png)':'PNG image (.png)','Tất cả: Word + PDF + PowerPoint + Excel + TXT':'All: Word + PDF + PowerPoint + Excel + TXT',
'Chế độ giữ định dạng':'Layout mode','Giữ nguyên giao diện gốc (khuyên dùng)':'Preserve original layout (recommended)','Chỉnh sửa được (trích chữ và bảng)':'Editable (extract text and tables)',
'⚙ Tùy chỉnh ảnh xuất':'⚙ Image export settings','Tên file (không cần đuôi)':'File name (no extension)',
'0 ảnh':'0 images','{0} ảnh':'{0} images','Tự xếp A–Z khi thêm':'Auto-sort A–Z when adding','Sắp xếp A–Z':'Sort A–Z','Đảo ngược':'Reverse','Chưa có ảnh nào.':'No images yet.','Chuyển đổi':'Convert',
'Lên':'Move up','Xuống':'Move down','Xoay 90°':'Rotate 90°','Xóa':'Remove','{0} khối':'{0} blocks',
'⚠️ Cảnh báo':'⚠️ Warning',
'Bạn đang tiến hành chuyển đổi file cùng định dạng với file ban đầu bạn có chắc chắn muốn chuyển đổi chứ?':'You are about to convert a file to the same format as the original. Are you sure you want to proceed?',
'Tệp bị ảnh hưởng:':'Affected files:','Có':'Yes','Không':'No',
'Chọn "Có" để sao chép nguyên bản (và nén nếu bạn đã tick Giảm dung lượng file). Chọn "Không" để xóa các tệp này khỏi danh sách và dừng lại.':'Choose "Yes" to copy the original intact (compressed if "Reduce file size" is ticked). Choose "No" to remove these files from the list and stop.',
'🖼️ Chuyển sang ảnh: tùy chỉnh ảnh xuất':'🖼️ Convert to image: export settings','Định dạng ảnh':'Image format','Độ phân giải (DPI)':'Resolution (DPI)',
'72 DPI (xem trên màn hình)':'72 DPI (screen viewing)','200 DPI (khuyên dùng)':'200 DPI (recommended)','300 DPI (in ấn)':'300 DPI (print)','600 DPI (siêu nét)':'600 DPI (ultra-sharp)',
'Chiều rộng tùy chỉnh (px, 0 = theo DPI)':'Custom width (px, 0 = from DPI)','Chế độ màu':'Colour mode','Màu':'Colour','Đen trắng (thang xám)':'Greyscale','Chất lượng JPG:':'JPG quality:',
'Thông tin ảnh xuất':'Output image information','Hủy':'Cancel','Chuyển đổi ngay':'Convert now',
'Nguồn mẫu':'Sample source','Số tệp nguồn':'Source files','Kích thước trang':'Page size','Kích thước ảnh':'Image size','Megapixel':'Megapixels','Độ phân giải':'Resolution','Định dạng':'Format','Chế độ màu ':'Colour mode ','Dung lượng ước tính (mỗi ảnh)':'Estimated size (per image)',
'Trang A4 mặc định':'Default A4 page','theo chiều rộng tùy chỉnh':'from the custom width','Nén không mất dữ liệu':'Lossless compression','Chất lượng {0}%':'Quality {0}%','Màu':'Colour',
'Hãy thêm ảnh hoặc tài liệu trước khi chuyển đổi.':'Please add images or documents before converting.',
'Đang xử lý…':'Processing…','Đã xóa các tệp cùng định dạng khỏi danh sách và không thực hiện chuyển đổi.':'The same-format files were removed from the list and no conversion was performed.',
'Đang sao chép {0}…':'Copying {0}…','Đang nén {0}…':'Compressing {0}…','Không có nội dung để chuyển đổi.':'There is nothing to convert.','Có lỗi xảy ra: ':'An error occurred: ',
'Đang dựng trang {0}…':'Rendering the pages of {0}…','Đang đọc {0}…':'Reading {0}…','Đang đọc {0} (trang {1}/{2})…':'Reading {0} (page {1}/{2})…',
'Đang dàn trang văn bản…':'Laying out the text…','Đang cải thiện ảnh {0}/{1} (có thể mất vài giây)…':'Enhancing image {0}/{1} (this may take a few seconds)…','Đang xử lý ảnh {0}/{1}…':'Processing image {0}/{1}…',
'Đang đóng gói file Word…':'Packaging the Word file…','Đang tạo file PDF…':'Creating the PDF file…','Đang tạo file PowerPoint…':'Creating the PowerPoint file…','Đang tạo file Excel…':'Creating the Excel file…','Đang xuất ảnh…':'Exporting images…','Đang xuất ảnh {0}/{1}…':'Exporting image {0}/{1}…','Đang đóng gói ảnh (.zip)…':'Packaging the images (.zip)…',
'⬇ Tải {0} ({1} MB)':'⬇ Download {0} ({1} MB)','Hoàn tất {0} file. Bấm nút bên dưới để tải về máy.':'Done: {0} file(s). Press a button below to download.',
' File khá nặng, hãy tick "Giảm dung lượng file" rồi chuyển đổi lại để nhẹ hơn.':' The output is fairly large; tick "Reduce file size" and convert again for a lighter file.',
'Đã tải {0} về máy.':'{0} has been downloaded.','Bạn đã hủy tải file, bấm lại nút để tải.':'Download cancelled; press the button again to download.','Không tải được: ':'Could not download: ',
'Không tải được thư viện PowerPoint từ bất kỳ nguồn nào. Hãy kiểm tra mạng / tắt trình chặn quảng cáo rồi thử lại.':'The PowerPoint library could not be loaded from any source. Check your connection or disable ad blockers, then try again.',
'Không tải được thư viện Excel. Kiểm tra mạng hoặc tắt trình chặn quảng cáo rồi thử lại.':'The Excel library could not be loaded. Check your connection or disable ad blockers, then try again.',
'Không tải được bộ đọc PDF. Kiểm tra mạng rồi thử lại.':'The PDF reader could not be loaded. Check your connection and try again.','Không tải được bộ đọc PDF.':'The PDF reader could not be loaded.',
'Không tải được thư viện nén PDF. Kiểm tra mạng rồi thử lại.':'The PDF compression library could not be loaded. Check your connection and try again.',
'Không tải được thư viện PDF, hãy kiểm tra mạng rồi thử lại':'The PDF library could not be loaded; check your connection and try again',
'không phải file .docx hợp lệ':'not a valid .docx file','không phải file .pptx hợp lệ':'not a valid .pptx file',
'không tìm thấy nội dung chữ (có thể là file trống)':'no text content was found (the file may be empty)',
'{0}: PDF không có lớp chữ (bản scan), chỉ dùng được chế độ giữ nguyên giao diện.':'{0}: this PDF has no text layer (a scan); only the layout-preserving mode can be used.',
'Excel và TXT chỉ xuất được chữ. Hãy thêm tài liệu, hoặc chọn Word / PDF / PowerPoint để xuất ảnh.':'Excel and TXT exports contain text only. Add a document, or choose Word / PDF / PowerPoint to export images.',
'Bảng':'Table','Nội dung':'Content',' (tiếp)':' (cont.)','trang':'page'
,'Ảnh WebP (.webp)':'WebP image (.webp)'
,'Khoảng trang PDF (vd: 1-3, 5 · trống = tất cả)':'PDF page range (e.g. 1-3, 5 · empty = all)'
,'Tất cả các trang':'All pages'
,'Chất lượng ảnh (JPG / WebP):':'Image quality (JPG / WebP):'
,'✨ Nền động':'✨ Live motion'
,'⏸ Tắt động':'⏸ Motion off'
,'❓ Hướng dẫn':'❓ Guide'
,'Không hiện lại lần sau':'Don\'t show again next time'
,'Đang tách trang {0}…':'Extracting pages from {0}…'
,'Xem trước ảnh':'Image preview'
,'◀ Trước':'◀ Prev'
,'▶ Sau':'▶ Next'
,'Đóng':'Close'
,'Kéo thả thẻ để đổi thứ tự, bấm vào ảnh để phóng to xem trước.':'Drag cards to reorder, click any image to zoom preview.'
,'{0} trang':'{0} pages'
,'Đã dán {0} ảnh từ bộ nhớ tạm.':'Pasted {0} image(s) from clipboard.'
};
const t=(s,...a)=>{let o=lang==='en'&&EN[s]!=null?EN[s]:s;a.forEach((v,i)=>{o=o.split('{'+i+'}').join(v)});return o};
function applyLang(){
  document.documentElement.lang=lang;
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>(!n.nodeValue.trim()||n.parentElement.closest('script,style,.keep'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),ns=[];
  while(w.nextNode())ns.push(w.currentNode);
  ns.forEach(n=>{if(n._o===undefined)n._o=n.nodeValue;const k=n._o.trim();n.nodeValue=n._o.replace(k,()=>lang==='en'&&EN[k]!=null?EN[k]:k)});
  document.querySelectorAll('.dd').forEach(d=>d._r&&d._r());
}
const ddr=s=>{const d=s.nextElementSibling;d&&d._r&&d._r()};
