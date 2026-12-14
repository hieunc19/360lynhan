(function () {
  'use strict';

  const groups = {
    overview: 'Tổng quan di tích',
    approach: 'Cổng và lối đi',
    courtyard: 'Không gian sân',
    interior: 'Hành lang và nội thất',
    worship: 'Không gian thờ tự'
  };

  // duration là số giây đọc dự kiến ở tốc độ chuẩn.
  const entries = [
    {
      id: '0-01_bentrong',
      group: groups.interior,
      script: 'Gian Đại bái là một phần trong cụm di tích có quy mô kiến trúc lớn. Các đồ thờ, hiện vật và chi tiết chạm khắc của di tích mang phong cách nghệ thuật từ thế kỷ XVII đến đầu thế kỷ XIX. Ở góc nhìn này, bảng công đức, hàng cột gỗ và hệ xà mái cho thấy cách không gian trong nhà nối với hiên và sân.',
      audioSrc: '/assets/narration/0-01_bentrong.wav',
      duration: 23
    },
    {
      id: '1-01_toancanh',
      group: groups.overview,
      script: 'Cụm Đình – Chùa Mạc Thượng được xây dựng năm 1677, vào thời vua Lê Hy Tông, niên hiệu Vĩnh Trị thứ hai. Di tích nằm trong khuôn viên rộng 5.678 mét vuông, có công trình kiến trúc, vườn cây và hồ nước. Từ góc nhìn toàn cảnh, sân gạch, các nếp nhà và cây xanh cho thấy mối liên hệ giữa những thành phần ấy trong cùng khuôn viên.',
      audioSrc: '/assets/narration/1-01_toancanh.wav',
      duration: 23
    },
    {
      id: '2-02_bentrong',
      group: groups.interior,
      script: 'Lối đi phía trong khá hẹp, nằm giữa bức vách sáng màu và hàng cột tròn. Dọc theo vách là những hốc vòm đặt các hình tượng sơn đỏ ánh vàng. Ở tầm mắt còn có những món gốm hoa lam. Hãy nhìn tiếp lên phía trên để nhận ra hàng ngói và các thanh đỡ mái.',
      audioSrc: '/assets/narration/2-02_bentrong.wav',
      duration: 19
    },
    {
      id: '3-03_bentrong',
      group: groups.worship,
      script: 'Qua dãy cửa gỗ là không gian đặt các ban thờ. Phần khung trang trí đỏ và vàng nằm ở vị trí dễ nhận thấy, phía sau là các ban thờ cùng những pho tượng đặt hai bên. Hãy quan sát từ ngoài vào trong để thấy cách các lớp đồ thờ được bố trí dưới hệ cột và xà gỗ.',
      audioSrc: '/assets/narration/3-03_bentrong.wav',
      duration: 21
    },
    {
      id: '4-04_san',
      group: groups.courtyard,
      script: 'Điểm chuyển từ sân lên hiên nằm ngay ở dãy bậc đá phía trước. Gần chân thềm là lư đá và đôi đèn đá; phía trên, đèn lồng treo dọc theo mái. Khi xoay góc nhìn sang hai bên, các ô cửa tròn và tán cây lớn sẽ lần lượt hiện ra, giúp nhận biết rõ hơn không gian quanh sân.',
      audioSrc: '/assets/narration/4-04_san.wav',
      duration: 21
    },
    {
      id: '5-05_san',
      group: groups.courtyard,
      script: 'Ba thân cau vươn lên cạnh mái hiên là dấu mốc nổi bật của góc sân này. Từ đây, có thể thấy các dãy nhà đổi hướng quanh khoảng sân gạch. Hãy chú ý công trình nhỏ có nhiều tầng mái cong gần hiên; hình dáng của công trình này khác với những đường mái dài ở các nếp nhà xung quanh.',
      audioSrc: '/assets/narration/5-05_san.wav',
      duration: 21
    },
    {
      id: '6-06_san',
      group: groups.courtyard,
      script: 'Ở mép sân là một bể nước có viền gạch hai màu. Những khối đá sẫm nhô lên khỏi mặt nước, nằm giữa bóng cây và các chậu cây thấp. Hãy quan sát đường gạch chạy men theo thành bể rồi mở ra khoảng sân rộng. Từ góc này vẫn có thể nhìn thấy bậc đá và hàng cột dưới mái hiên.',
      audioSrc: '/assets/narration/6-06_san.wav',
      duration: 21
    },
    {
      id: '7-07_san',
      group: groups.courtyard,
      script: 'Khoảng vườn nhỏ nằm dưới tán cây, với một pho tượng màu sáng đặt trên bệ. Phía trước có hoa và đĩa quả; gần lối đi là lư đá cùng những chiếc đèn đá dáng mái. Hãy nhìn theo lối gạch hẹp giữa các chậu cây để thấy khu vực này tách khỏi khoảng sân rộng bên ngoài.',
      audioSrc: '/assets/narration/7-07_san.wav',
      duration: 20
    },
    {
      id: '8-08_cong',
      group: groups.approach,
      script: 'Tại vị trí này, nền gạch đỏ gặp lối bê tông màu xám. Chiếc ghế đá cạnh trụ vuông là dấu mốc dễ nhận ra ngay bên đường. Hãy nhìn dọc theo hai thành thấp và hàng cây chạy sát mép lối. Con đường tiếp tục hướng về phía cổng ở xa, tạo thành trục dẫn ra ngoài.',
      audioSrc: '/assets/narration/8-08_cong.wav',
      duration: 20
    },
    {
      id: '9-09_cong',
      group: groups.approach,
      script: 'Phía trước là vòm cổng nằm ở cuối lối bê tông. Phần mái gồm hai tầng xếp chồng, các đầu mái cong vươn ra hai bên. Bên dưới là thân cổng và hai cánh cửa mở sát mép lối đi. Hãy quan sát theo chiều từ mặt đường lên đỉnh mái, rồi nhìn xuyên qua vòm cổng về phía hàng cây.',
      audioSrc: '/assets/narration/9-09_cong.wav',
      duration: 21
    },
    {
      id: '10-10_cong',
      group: groups.approach,
      script: 'Đây là mặt cổng nhìn từ phía sân gạch. Hai mảng chữ lớn nằm hai bên vòm, phía dưới có các chậu cây màu sáng đặt gần cánh cửa. Dọc một bên là hàng rào sắt, bên còn lại mở ra khoảng sân và dãy cột sáng màu. Góc nhìn này cho thấy rõ mối liên hệ giữa cổng và sân phía trong.',
      audioSrc: '/assets/narration/10-10_cong.wav',
      duration: 21
    },
    {
      id: '11-11_bentrong',
      group: groups.interior,
      script: 'Trong gian nhà, chiếc trống đặt cạnh cột gỗ là vật mốc dễ nhận thấy. Trên mặt trống có hình ngôi sao ở giữa, bao quanh là một vòng họa tiết tam giác. Ở gần đó là khung gỗ sơn đỏ với chi tiết trang trí màu vàng. Hãy quan sát cả những vật dụng này lẫn hệ xà gỗ phía trên.',
      audioSrc: '/assets/narration/11-11_bentrong.wav',
      duration: 21
    },
    {
      id: '12-12_bentrong',
      group: groups.interior,
      script: 'Chiếc chiêng màu sẫm treo sát cột gỗ, với núm tròn nhô lên ở chính giữa. Bên cạnh là lối hẹp chạy dọc theo dãy cửa gỗ tối màu. Hãy nhìn sang ô cửa có song sắt, rồi đưa mắt lên phần đầu xà chạm nổi dưới mái ngói. Những chi tiết này giúp phân biệt góc nhìn với gian có chiếc trống.',
      audioSrc: '/assets/narration/12-12_bentrong.wav',
      duration: 21
    },
    {
      id: '13-13_bentrong',
      group: groups.worship,
      script: 'Ban thờ ở góc này được đặt trên bệ cao ốp gạch màu nâu. Trên mặt ban có ba bát hương và những đồ thờ điểm màu vàng. Phía trước là lối đi hẹp cạnh cột sơn đỏ. Hãy quan sát thêm mảng gỗ trang trí đỏ vàng ở phía đối diện để thấy rõ cách các chi tiết được bố trí quanh ban thờ.',
      audioSrc: '/assets/narration/13-13_bentrong.wav',
      duration: 22
    },
    {
      id: '14-14_bentrong',
      group: groups.worship,
      script: 'Ở sát vách gỗ sẫm là một ban thờ có nền đỏ và các đường chạm màu vàng. Bát hương lớn nằm gần trung tâm mặt ban, hai bên là chân đèn và đồ lễ. Khi nhìn thấp xuống, phần chân ban có hoa văn nổi cũng hiện ra rõ hơn. Đây là góc nhìn gần, tập trung vào các lớp trang trí của ban thờ.',
      audioSrc: '/assets/narration/14-14_bentrong.wav',
      duration: 22
    },
    {
      id: '15-15_bentrong',
      group: groups.worship,
      script: 'Từ lối giữa gian, tấm chiếu xanh dẫn tầm nhìn về chiếc bàn phủ vải vàng và phần khung thờ phía trong. Phía trên lối vào là đôi lọng vàng tạo thành điểm nhấn. Hãy quan sát tiếp hai hàng cột gỗ và hệ xà ngang; các chi tiết chạm ở đầu cột làm rõ kết cấu của không gian này.',
      audioSrc: '/assets/narration/15-15_bentrong.wav',
      duration: 21
    },
    {
      id: '16-16_bentrong',
      group: groups.worship,
      script: 'Ở vị trí gần bàn thờ hơn, đôi bình gốm hoa lam được đặt cân xứng hai bên. Gần mỗi bình là một vật trang trí dáng chim. Hai phía còn có những vật dụng dạng cán dài, đầu trang trí màu vàng, đặt trên giá gỗ sơn đỏ. Hãy quan sát cách các hiện vật được sắp xếp quanh trục giữa của gian.',
      audioSrc: '/assets/narration/16-16_bentrong.wav',
      duration: 22
    },
    {
      id: '17-17_bentrong',
      group: groups.interior,
      script: 'Khoảng hiên dưới mái ngói mở ra sân lát gạch. Hàng cột tròn đặt trên chân đá chạy dọc theo hiên, phía trong là dãy cửa gỗ sẫm màu. Hãy nhìn lên hệ xà và các chi tiết chạm ở đầu cột, rồi nhìn qua những khoảng trống giữa các nhịp cột để thấy sân và mái nhà ở phía đối diện.',
      audioSrc: '/assets/narration/17-17_bentrong.wav',
      duration: 21
    }
  ];

  const titles = new Map(window.APP_DATA.scenes.map(({ id, name }) => [id, name]));
  window.NARRATION_DATA = Object.freeze(Object.fromEntries(entries.map((entry) => [
    entry.id,
    Object.freeze({ ...entry, title: titles.get(entry.id) })
  ])));
})();
