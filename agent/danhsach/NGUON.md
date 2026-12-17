# Nguồn của `xau.txt.gz`

Dựng bằng `scripts/dung-danh-sach-xau.mjs` (lọc và rút gọn từ các nguồn dưới đây, bỏ tay vài trang bị gán nhầm).

- StevenBlack/hosts — MIT, Copyright © 2026 Steven Black
- bigdargon/hostsVN — MIT, Copyright (c) 2026 BigDargon
- blocklistproject/Lists, ShadowWhisperer/BlockLists — Unlicense (phạm vi công cộng)
- UT1 Toulouse và DNS 1.1.1.3 chỉ dùng để xác nhận lần hai, không lấy tên từ đó.
- Phần soát tay: `scripts/soat-tay-xau.txt`.
- Tranco top 1M chỉ dùng để xếp hạng lúc dựng, không nằm trong file.

Giấy phép MIT của hai nguồn đầu:

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

`worker/src/danhmuc.js` (`LOC_XAU_THEM`) là phần bổ sung soát tay từng tên miền ở server, không nằm trong file này.
Tên được chọn khi đối chiếu tỉ lệ lọt với danh sách HaGeZi (chỉ dùng để đo), rồi phân loại lại bằng DNS 1.1.1.3, blocklistproject, ShadowWhisperer và UT1.
